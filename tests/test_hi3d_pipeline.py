"""Tests for the Hi3D client, asset cache, job pipeline and Issue #17 analyzer fields.

All Hi3D traffic goes to MockHi3DTransport: no network, no keys, no credits.
"""

import base64
import json
import os
import struct
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path
from unittest import mock

from backend import pipeline
from backend.asset_cache import AssetCache
from backend.hi3d_client import FORMAT_CODES, Hi3DClient, Hi3DError, Hi3DTimeout, build_split_fields
from backend.hi3d_mock import MockHi3DTransport, tetra_glb, tetra_stl
from backend.repair_analyzer import analyze_repair_input
from backend.server import create_server


def make_client(tmp: str, transport: MockHi3DTransport | None = None, **kw) -> Hi3DClient:
    return Hi3DClient(
        access_key="ak",
        secret_key="sk",
        api_base="https://mock-hi3d.invalid",
        cache_root=Path(tmp),
        transport=transport or MockHi3DTransport(),
        sleep=lambda s: None,
        **kw,
    )


def form_fields(body: bytes) -> dict[str, str]:
    """Read simple text fields back out of a multipart body."""
    fields = {}
    for part in body.decode("latin-1").split("--")[1:]:
        if 'name="' in part and "filename=" not in part and "\r\n\r\n" in part:
            name = part.split('name="', 1)[1].split('"', 1)[0]
            fields[name] = part.split("\r\n\r\n", 1)[1].rsplit("\r\n", 1)[0]
    return fields


class TestSplitFields(unittest.TestCase):
    def test_general_split_uses_level_and_no_joint(self):
        self.assertEqual(
            build_split_fields(split_type="general", level="high", output_format="stl"),
            {"model": "general", "format": 3, "level": "high"},
        )

    def test_character_split_sends_template_joint_and_merge(self):
        for joint in ("pin", "ball", "dovetail"):
            fields = build_split_fields(split_type="character", template="e", joint=joint, merge="no", output_format="glb")
            self.assertEqual(fields, {"model": "character", "format": 2, "part": "e", "joint": joint, "merge": "no"})

    def test_rejects_joint_on_general_and_bad_values(self):
        with self.assertRaises(ValueError):
            build_split_fields(split_type="general", joint="dovetail")
        with self.assertRaises(ValueError):
            build_split_fields(split_type="character", template="z")
        with self.assertRaises(ValueError):
            build_split_fields(output_format="step")


class TestHi3DClient(unittest.TestCase):
    def test_token_is_basic_auth_and_cached(self):
        with tempfile.TemporaryDirectory() as tmp:
            transport = MockHi3DTransport()
            client = make_client(tmp, transport)
            self.assertEqual(client.get_access_token(), "mock-token")
            client.get_access_token()
            auth_calls = [c for c in transport.calls if c["path"] == "/open-api/v1/auth/token"]
            self.assertEqual(len(auth_calls), 1)
            self.assertEqual(auth_calls[0]["headers"]["Authorization"], "Basic " + base64.b64encode(b"ak:sk").decode())

    def test_missing_keys_raise_clear_error(self):
        client = Hi3DClient(access_key="", secret_key="", transport=MockHi3DTransport())
        self.assertFalse(client.is_configured)
        with self.assertRaises(Hi3DError):
            client.get_access_token()

    def test_image_task_sends_documented_fields(self):
        with tempfile.TemporaryDirectory() as tmp:
            transport = MockHi3DTransport()
            task_id = make_client(tmp, transport).submit_image_task(b"\x89PNG", "fan.png")
            self.assertTrue(task_id)
            submit = [c for c in transport.calls if c["path"] == "/open-api/v1/submit-task"][0]
            self.assertEqual(
                form_fields(submit["body"]),
                {"request_type": "3", "model": "hitem3dv2.1", "resolution": "1536fast", "format": "2", "pbr": "1"},
            )
            self.assertIn(b'name="images"; filename="fan.png"', submit["body"])

    def test_image_task_rejects_wrong_resolution(self):
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):
                make_client(tmp).submit_image_task(b"x", model="hitem3dv2.1", resolution="1024")

    def test_split_task_is_multipart_with_mesh_url(self):
        with tempfile.TemporaryDirectory() as tmp:
            transport = MockHi3DTransport()
            make_client(tmp, transport).submit_split_task(
                mesh_url="https://example.com/fan.glb", split_type="character", template="f", joint="dovetail", output_format="stl"
            )
            call = [c for c in transport.calls if c["path"] == "/open-api/v1/split/create-task"][0]
            self.assertTrue(call["headers"]["Content-Type"].startswith("multipart/form-data"))
            self.assertEqual(
                form_fields(call["body"]),
                {"model": "character", "format": "3", "part": "f", "joint": "dovetail", "merge": "yes", "mesh_url": "https://example.com/fan.glb"},
            )

    def test_wait_for_task_polls_until_success(self):
        with tempfile.TemporaryDirectory() as tmp:
            client = make_client(tmp, MockHi3DTransport(polls_until_success=3))
            states = []
            data = client.wait_for_task(client.submit_image_task(b"x"), "image", on_update=lambda d: states.append(d["state"]))
            self.assertEqual(states, ["queueing", "processing", "success"])
            self.assertTrue(data["url"].startswith("https://"))

    def test_wait_for_task_reports_failure_and_timeout(self):
        with tempfile.TemporaryDirectory() as tmp:
            client = make_client(tmp, MockHi3DTransport(fail_tasks=True))
            with self.assertRaises(Hi3DError):
                client.wait_for_task(client.submit_image_task(b"x"))
            now = [0.0]
            slow = make_client(tmp, MockHi3DTransport(polls_until_success=99), clock=lambda: now[0])
            slow._sleep = lambda s: now.__setitem__(0, now[0] + s)
            with self.assertRaises(Hi3DTimeout):
                slow.wait_for_task(slow.submit_image_task(b"x"), poll_interval=3, timeout=10)

    def test_refreshes_token_once_on_401(self):
        with tempfile.TemporaryDirectory() as tmp:
            transport = MockHi3DTransport()
            client = make_client(tmp, transport)
            client._cached_token = "expired"
            self.assertTrue(client.submit_image_task(b"x"))
            self.assertEqual(len([c for c in transport.calls if c["path"] == "/open-api/v1/auth/token"]), 1)

    def test_error_code_in_200_body_is_an_error(self):
        with tempfile.TemporaryDirectory() as tmp:
            client = make_client(tmp)
            with self.assertRaises(Hi3DError):
                client.query_task("does-not-exist", "image")


class TestAssetCache(unittest.TestCase):
    def test_save_records_manifest_and_rejects_traversal(self):
        with tempfile.TemporaryDirectory() as tmp:
            cache = AssetCache(Path(tmp))
            entry = cache.save_bytes("khind-fan-neck-joint", "split-1.stl", tetra_stl(), kind="split", format="stl", hi3dTaskId="t1")
            self.assertEqual(entry["url"], "/cache/repairs/khind-fan-neck-joint/split-1.stl")
            manifest = json.loads((Path(tmp) / "khind-fan-neck-joint" / "assets.json").read_text())
            self.assertEqual(manifest["assets"][0]["sha256"], entry["sha256"])
            self.assertEqual(cache.find_asset("khind-fan-neck-joint", "stl")["file"], "split-1.stl")
            with self.assertRaises(ValueError):
                cache.save_bytes("../etc", "x.stl", b"x")
            with self.assertRaises(ValueError):
                cache.download(lambda u: b"x", "http://insecure.example.com/a.glb", "khind-fan-neck-joint", "a.glb")

    def test_mock_glb_is_valid_binary_gltf(self):
        glb = tetra_glb()
        magic, version, length = struct.unpack("<4sII", glb[:12])
        self.assertEqual((magic, version, length), (b"glTF", 2, len(glb)))


class TestPipeline(unittest.TestCase):
    def test_generate_then_split_downloads_into_cache(self):
        with tempfile.TemporaryDirectory() as tmp:
            client = make_client(tmp)
            job = pipeline.start_generate_job("khind-fan-neck-joint", b"\x89PNG", client=client, background=False)
            self.assertEqual(job["state"], "success", job)
            self.assertFalse(job["fallback"])
            glb = job["assets"][0]
            self.assertEqual(glb["format"], "glb")
            self.assertTrue((Path(tmp) / "khind-fan-neck-joint" / glb["file"]).is_file())

            mesh = (Path(tmp) / "khind-fan-neck-joint" / glb["file"]).read_bytes()
            split = pipeline.start_split_job(
                "khind-fan-neck-joint", {"split_type": "general", "level": "medium", "output_format": "stl"},
                mesh_bytes=mesh, mesh_filename=glb["file"], client=client, background=False,
            )
            self.assertEqual(split["state"], "success", split)
            self.assertTrue(split["assets"][0]["url"].endswith(".stl"))
            self.assertEqual(len(AssetCache(Path(tmp)).list_assets("khind-fan-neck-joint")), 2)

    def test_failure_falls_back_to_cached_asset(self):
        with tempfile.TemporaryDirectory() as tmp:
            AssetCache(Path(tmp)).save_bytes("ikea-lack-cam-bracket", "seed.glb", tetra_glb(), kind="model", format="glb")
            client = make_client(tmp, MockHi3DTransport(fail_tasks=True))
            job = pipeline.start_generate_job("ikea-lack-cam-bracket", b"x", client=client, background=False)
            self.assertEqual(job["state"], "success")
            self.assertTrue(job["fallback"])
            self.assertEqual(job["assets"][0]["file"], "seed.glb")
            self.assertIn("failed", job["error"])

    def test_no_keys_and_no_cache_fails_cleanly(self):
        with tempfile.TemporaryDirectory() as tmp:
            client = Hi3DClient(access_key="", secret_key="", cache_root=Path(tmp), transport=MockHi3DTransport())
            job = pipeline.start_generate_job("ikea-lack-cam-bracket", b"x", client=client, background=False)
            self.assertEqual(job["state"], "failed")
            self.assertTrue(job["fallback"])


class TestAnalyzerIssueFields(unittest.TestCase):
    def test_snake_case_fields_sit_beside_session(self):
        result = analyze_repair_input(query_text="kipas khind kepala jatuh", error_code="SF-TILT", lang="ms")
        self.assertEqual(result["session"]["id"], "khind-fan-neck-joint")
        self.assertEqual(result["error_code"], "SF-TILT")
        self.assertIn("ratchet", result["error_diagnosis"].lower())  # Malay summary mentions 'ratchet'
        self.assertEqual(len(result["steps"]), len(result["session"]["steps"]))
        self.assertEqual(set(result["steps"][0]), {"step_number", "part_id", "action_icon", "instruction", "warning"})
        self.assertLess(result["estimated_pla_myr"], result["oem_price_myr"])
        self.assertEqual(result["savings_myr"], round(result["oem_price_myr"] - result["estimated_pla_myr"], 2))
        self.assertTrue(result["replacement_part_stl_url"].endswith(".stl"))
        self.assertFalse(result["fallback"])

    def test_live_request_without_key_falls_back_with_warning(self):
        with mock.patch.dict(os.environ, {"VISION_API_KEY": ""}):
            result = analyze_repair_input(query_text="IKEA LACK cam lock", live_api=True)
        self.assertEqual(result["session"]["id"], "ikea-lack-cam-bracket")
        self.assertTrue(result["fallback"])
        self.assertTrue(result["warnings"])

    def test_vision_reply_is_used_when_it_matches(self):
        reply = {"sessionId": "panasonic-fridge-shelf-clip", "applianceName": "Panasonic NR-BL307", "detectedErrorCode": None,
                 "diagnosis": "Right shelf clip snapped.", "confidence": 0.9}
        with mock.patch.dict(os.environ, {"VISION_API_KEY": "test"}), \
             mock.patch("backend.repair_analyzer._post_chat", return_value={"choices": [{"message": {"content": "```json\n" + json.dumps(reply) + "\n```"}}]}):
            result = analyze_repair_input(query_text="rak peti sejuk", live_api=True, image_b64="aGVsbG8=")
        self.assertEqual(result["matchedBy"], "vision-llm-api")
        self.assertEqual(result["appliance_name"], "Panasonic NR-BL307")
        self.assertEqual(result["error_diagnosis"], "Right shelf clip snapped.")
        self.assertEqual(result["confidence"], 0.9)

    def test_vision_error_never_breaks_the_response(self):
        with mock.patch.dict(os.environ, {"VISION_API_KEY": "test"}), \
             mock.patch("backend.repair_analyzer._post_chat", side_effect=TimeoutError()):
            result = analyze_repair_input(query_text="khind fan", live_api=True)
        self.assertEqual(result["session"]["id"], "khind-fan-neck-joint")
        self.assertTrue(result["fallback"])


class TestJobEndpoints(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        os.environ["PASANG3D_QUIET_LOGS"] = "1"
        cls.env = mock.patch.dict(os.environ, {"HI3D_MOCK": "1", "HI3D_POLL_SECONDS": "0.01"})
        cls.env.start()
        cls.server = create_server("127.0.0.1", 0)
        cls.port = cls.server.server_address[1]
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.env.stop()

    def _req(self, path, payload=None):
        data = json.dumps(payload).encode() if payload is not None else None
        req = urllib.request.Request(f"http://127.0.0.1:{self.port}{path}", data=data, method="POST" if data else "GET",
                                     headers={"Content-Type": "application/json"} if data else {})
        try:
            with urllib.request.urlopen(req, timeout=5) as resp:
                return resp.status, json.loads(resp.read())
        except urllib.error.HTTPError as exc:
            return exc.code, json.loads(exc.read())

    def test_generate_job_runs_in_mock_mode(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch("backend.hi3d_client.DEFAULT_CACHE_ROOT", Path(tmp)), \
             mock.patch("backend.asset_cache.DEFAULT_CACHE_ROOT", Path(tmp)):
            status, health = self._req("/api/health")
            self.assertEqual(health["hi3dMode"], "mock")
            image = "data:image/png;base64," + base64.b64encode(b"\x89PNG").decode()
            status, job = self._req("/api/hi3d/generate", {"repairId": "khind-fan-neck-joint", "imageBase64": image})
            self.assertEqual(status, 202)
            for _ in range(200):
                status, job = self._req(f"/api/jobs/{job['jobId']}")
                if job["state"] in ("success", "failed"):
                    break
                time.sleep(0.02)
            self.assertEqual(job["state"], "success", job)
            self.assertTrue(job["mock"])
            self.assertTrue(job["assets"][0]["url"].startswith("/cache/repairs/khind-fan-neck-joint/"))
            status, listing = self._req("/api/repairs/khind-fan-neck-joint/assets")
            self.assertEqual(len(listing["assets"]), 1)

    def test_bad_requests_get_400_or_404(self):
        self.assertEqual(self._req("/api/hi3d/split", {"repairId": "khind-fan-neck-joint", "splitType": "general", "joint": "pin", "modelUrl": "https://e.com/a.glb"})[0], 400)
        self.assertEqual(self._req("/api/hi3d/generate", {"repairId": "nope", "imageBase64": "aGk="})[0], 404)
        self.assertEqual(self._req("/api/hi3d/generate", {"repairId": "khind-fan-neck-joint", "imageBase64": "%%%"})[0], 400)
        self.assertEqual(self._req("/api/jobs/missing")[0], 404)


if __name__ == "__main__":
    unittest.main()
