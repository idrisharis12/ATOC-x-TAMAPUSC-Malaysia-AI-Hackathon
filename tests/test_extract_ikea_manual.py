import unittest

from scripts.extract_ikea_manual import extract_hardware


class TestExtractIkeaManual(unittest.TestCase):
    def test_pairs_alex_hardware_page_grid(self):
        # Grid as produced by `pdftotext -layout` for ALEX AA-2242840-5 page 3.
        # Quantities sit above their part numbers; part columns are right of
        # the quantity columns (vertical part-number text).
        lines = [
            "    18x              20x   110519",
            "          119251",
            "",
            "",
            "",
            "",
            "    16x              4x",
            "          103114           110907",
            "",
            "",
            "",
            "",
            "    4x               10x   105021",
            "",
            "",
            "          10061614",
            "",
            "",
            "",
            "                     34x   118331",
            "    1x",
            "          100001",
            "",
            "",
            "",
            "                     16x",
            "                           101345",
        ]
        hardware = extract_hardware(lines)
        self.assertEqual(
            hardware,
            [
                {"partNumber": "100001", "quantity": 1},
                {"partNumber": "10061614", "quantity": 4},
                {"partNumber": "101345", "quantity": 16},
                {"partNumber": "103114", "quantity": 16},
                {"partNumber": "105021", "quantity": 10},
                {"partNumber": "110519", "quantity": 20},
                {"partNumber": "110907", "quantity": 4},
                {"partNumber": "118331", "quantity": 34},
                {"partNumber": "119251", "quantity": 18},
            ],
        )


if __name__ == "__main__":
    unittest.main()
