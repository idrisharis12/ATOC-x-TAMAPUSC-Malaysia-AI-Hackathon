import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

import manage_tasks  # noqa: E402


class TestManageTasks(unittest.TestCase):
    def test_partition_assignees_case_insensitive(self):
        active_set = {"idrisharis12"}
        pending_set = {"Nexoxeus", "NurNabihahMirza"}

        active, pending, unknown = manage_tasks.partition_assignees(
            ["@IDRISHARIS12", "nexoxeus", "@nurnabihahmirza", "futuredev", "nexoxeus"],
            active_set,
            pending_set,
        )

        self.assertEqual(active, ["idrisharis12"])
        self.assertEqual(pending, ["Nexoxeus", "NurNabihahMirza"])
        self.assertEqual(unknown, ["futuredev"])

    def test_build_issue_payload_excludes_pending_from_assignees(self):
        payload = manage_tasks.build_issue_payload(
            title="[Task] Build RAG pipeline",
            body="Implement baseline document retrieval.",
            priority="P1",
            area="ai-ml",
            milestone=2,
            active_assignees=["idrisharis12"],
            pending_assignees=["Nexoxeus"],
            unknown_assignees=["futuredev"],
        )

        self.assertEqual(payload["title"], "[Task] Build RAG pipeline")
        self.assertEqual(payload["labels"], ["task", "P1: high", "area: ai-ml"])
        self.assertEqual(payload["assignees"], ["idrisharis12"])
        self.assertEqual(payload["milestone"], 2)
        self.assertIn("@Nexoxeus", payload["body"])
        self.assertIn("<!-- pending-assignees: Nexoxeus,futuredev -->", payload["body"])

    def test_build_issue_payload_omits_assignees_when_none_active(self):
        payload = manage_tasks.build_issue_payload(
            title="[Task] Draft pitch deck",
            body="Outline problem and market slides.",
            priority="P2",
            area="pitch-docs",
            milestone=4,
            active_assignees=[],
            pending_assignees=["NurNabihahMirza"],
            unknown_assignees=[],
        )

        self.assertNotIn("assignees", payload)
        self.assertEqual(payload["labels"], ["task", "P2: normal", "area: pitch-docs"])
        self.assertIn("<!-- pending-assignees: NurNabihahMirza -->", payload["body"])

    def test_extract_pending_assignees_round_trip(self):
        payload = manage_tasks.build_issue_payload(
            title="Sync check",
            body="Initial text.",
            priority=None,
            area=None,
            milestone=None,
            active_assignees=[],
            pending_assignees=["Nexoxeus", "NurNabihahMirza"],
            unknown_assignees=[],
        )

        extracted = manage_tasks.extract_pending_assignees(payload["body"])
        self.assertEqual(extracted, ["Nexoxeus", "NurNabihahMirza"])


if __name__ == "__main__":
    unittest.main()
