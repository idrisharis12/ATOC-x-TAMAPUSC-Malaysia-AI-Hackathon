import json
import os
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from pathlib import Path

from backend.hi3d_client import Hi3DClient, encode_multipart_form, sanitize_segment, validate_remote_url
from backend.repair_analyzer import analyze_repair_input, load_manifest
from backend.server import create_server, load_dotenv


class TestPasang3DManifestAndAnalyzer(unittest.TestCase):
    def test_manifest_has_complete_trilingual_sessions(self):
        sessions = load_manifest()
        # The 3 scenarios from PR #20 stay the minimum bar; new repairs can be added.
        expected_ids = {
            "panasonic-fridge-shelf-clip",
            "khind-fan-neck-joint",
            "ikea-lack-cam-bracket",
            "ikea-billy-bookcase",
        }
        self.assertGreaterEqual(len(sessions), len(expected_ids))
        self.assertTrue(expected_ids.issubset({s["id"] for s in sessions}))

        for session in sessions:
            part_ids = {p["partId"] for p in session["parts"]}
            self.assertGreaterEqual(len(part_ids), 4)
            for lang in ("en", "ms", "zh"):
                self.assertTrue(session["summary"][lang].strip())
            for step in session["steps"]:
                self.assertIn(step["targetPartId"], part_ids)
                for lang in ("en", "ms", "zh"):
                    self.assertTrue(step["instruction"][lang].strip())
            fix = session["printableFix"]
            self.assertIn(fix["partId"], part_ids)
            self.assertLess(fix["estimatedCostMyr"], fix["oemReplacementMyr"])

    def test_analyzer_routes_all_three_malaysian_scenarios(self):
        fridge = analyze_repair_input(query_text="Panasonic peti sejuk shelf clip broken")
        self.assertEqual(fridge["session"]["id"], "panasonic-fridge-shelf-clip")

        fan = analyze_repair_input(error_code="SF-TILT", query_text="Khind stand fan drooping")
        self.assertEqual(fan["session"]["id"], "khind-fan-neck-joint")

        ikea = analyze_repair_input(query_text="IKEA LACK shelf cam lock stripped")
        self.assertEqual(ikea["session"]["id"], "ikea-lack-cam-bracket")


class TestHi3DClientSecurity(unittest.TestCase):
    def test_rejects_path_traversal_and_non_https_urls(self):
        client = Hi3DClient(access_key="", secret_key="")
        with self.assertRaises(ValueError):
            sanitize_segment("../evil.stl")
        with self.assertRaises(ValueError):
            client.resolve_cache_path("valid-id", "../../etc/passwd")
        with self.assertRaises(ValueError):
            validate_remote_url("http://insecure.example.com/a.glb")
        with self.assertRaises(ValueError):
            validate_remote_url("file:///etc/passwd")

    def test_multipart_encoding_contains_fields_and_file_bytes(self):
        body, ctype = encode_multipart_form(
            fields={"model": "hitem3dv2.1", "export_format": "glb"},
            files=[("images", "sample.png", b"\x89PNGtest")],
        )
        self.assertIn("multipart/form-data; boundary=", ctype)
        self.assertIn(b'name="model"', body)
        self.assertIn(b"hitem3dv2.1", body)
        self.assertIn(b'filename="sample.png"', body)
        self.assertIn(b"\x89PNGtest", body)


class TestPasang3DHttpServer(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        os.environ["PASANG3D_QUIET_LOGS"] = "1"
        cls.server = create_server("127.0.0.1", 0)
        cls.port = cls.server.server_address[1]
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=2)

    def _request_json(self, path: str, method: str = "GET", payload: dict | None = None):
        data = json.dumps(payload).encode("utf-8") if payload is not None else None
        headers = {"Content-Type": "application/json"} if data is not None else {}
        req = urllib.request.Request(f"http://127.0.0.1:{self.port}{path}", data=data, method=method, headers=headers)
        with urllib.request.urlopen(req, timeout=5) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))

    def test_health_repairs_and_analyze_endpoints(self):
        status, health = self._request_json("/api/health")
        self.assertEqual(status, 200)
        self.assertEqual(health["status"], "ok")
        self.assertGreaterEqual(health["cachedRepairs"], 4)

        status, repairs = self._request_json("/api/repairs")
        self.assertEqual(status, 200)
        self.assertGreaterEqual(len(repairs["sessions"]), 4)

        status, analyzed = self._request_json(
            "/api/analyze-repair",
            method="POST",
            payload={"query": "broken khind kipas neck", "errorCode": "SF-TILT"},
        )
        self.assertEqual(status, 200)
        self.assertEqual(analyzed["session"]["id"], "khind-fan-neck-joint")
        self.assertGreaterEqual(analyzed["latencyMs"], 0)

    def test_load_dotenv_sets_missing_without_overwriting(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            env_file = Path(tmpdir) / ".env"
            env_file.write_text('# comment\nTEST_PASANG3D_A="alpha"\nTEST_PASANG3D_B=beta\n', encoding="utf-8")
            os.environ["TEST_PASANG3D_B"] = "keep-existing"
            os.environ.pop("TEST_PASANG3D_A", None)
            try:
                count = load_dotenv(env_file)
                self.assertEqual(count, 1)
                self.assertEqual(os.environ.get("TEST_PASANG3D_A"), "alpha")
                self.assertEqual(os.environ.get("TEST_PASANG3D_B"), "keep-existing")
            finally:
                os.environ.pop("TEST_PASANG3D_A", None)
                os.environ.pop("TEST_PASANG3D_B", None)


if __name__ == "__main__":
    unittest.main()
