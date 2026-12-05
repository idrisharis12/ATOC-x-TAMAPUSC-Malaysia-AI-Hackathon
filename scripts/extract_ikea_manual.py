#!/usr/bin/env python3
"""Extract structured part/step references from an IKEA assembly-instruction PDF.

IKEA manuals share a predictable layout:
- Page 1: product name + article number
- Page 2: tools / warnings
- Page 3 (or nearby): hardware & fittings list — grid of part drawings, each with a
  part number (often vertical text) and a quantity like "18x"
- Pages 4..N-1: numbered assembly steps; each step references part numbers and
  quantities (callouts), with page footers carrying "<page>" and "AA-<article>-<rev>"

This script uses the PDF text layer (poppler `pdftotext`) — NOT OCR — so part
numbers come out exact. Rendered PNG pages are optional evidence (poppler
`pdftoppm`) for human/vision verification.

Usage:
  python3 scripts/extract_ikea_manual.py data/ikea_manuals/<product>/<product>.pdf \
      --out data/ikea_manuals/<product>/parts_reference.json [--render-pages]
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

QUANTITY_RE = re.compile(r"^(\d+)x$")
PART_RE = re.compile(r"^\d{6}(\d{2})?$")  # 6-digit, sometimes 8-digit (e.g. 10061614)
STEP_RE = re.compile(r"^(\d{1,2})$")


def pdftotext_pages(pdf: Path, first: int, last: int, layout: bool = True) -> list[list[str]]:
    out = subprocess.run(
        ["pdftotext", "-f", str(first), "-l", str(last), *(["-layout"] if layout else []), str(pdf), "-"],
        check=True, capture_output=True, text=True,
    ).stdout
    # pdftotext separates pages with form feeds
    return [p.splitlines() for p in out.split("\f") if p.strip()]


def page_count(pdf: Path) -> int:
    out = subprocess.run(["pdfinfo", str(pdf)], check=True, capture_output=True, text=True).stdout
    m = re.search(r"^Pages:\s+(\d+)$", out, re.MULTILINE)
    return int(m.group(1)) if m else 0


def extract_hardware(lines: list[str]) -> list[dict]:
    """Pair `<qty>x` tokens with their part number via 2D grid layout.

    IKEA hardware pages lay out a grid of hardware drawings. For each item the
    quantity ("18x") is drawn just above the drawing while the part number is
    set vertically beside/below it — so in the text layer a quantity at
    (row r, col c) belongs to the part number whose row is closest and whose
    column is at or slightly right of the quantity's column (they share a
    column slot, offset by a few characters). Pair by Euclidean distance with
    a horizontal penalty that prevents matching across column slots.
    """
    tokens: list[tuple[int, int, str]] = []  # (line_idx, col, token)
    for i, line in enumerate(lines):
        for m in re.finditer(r"\S+", line):
            tok = m.group(0)
            if QUANTITY_RE.match(tok) or PART_RE.match(tok):
                tokens.append((i, m.start(), tok))

    quantities = [t for t in tokens if QUANTITY_RE.match(t[2])]
    parts = [t for t in tokens if PART_RE.match(t[2])]

    used: set[int] = set()
    hardware: list[dict] = []
    for qi, qcol, qtok in quantities:
        qty = int(QUANTITY_RE.match(qtok).group(1))
        best, best_d = None, None
        for pi, (pj, pcol, _ptok) in enumerate(parts):
            if pi in used:
                continue
            # vertical proximity dominates; parts sit at-or-right of their qty
            dx = max(pcol - qcol, 0) if pcol >= qcol else abs(pcol - qcol) * 3
            dy = abs(pj - qi)
            d = dx * dx + dy * dy * 4
            if best_d is None or d < best_d:
                best, best_d = pi, d
        if best is not None:
            used.add(best)
            hardware.append({"partNumber": parts[best][2], "quantity": qty})
    hardware.sort(key=lambda h: h["partNumber"])
    return hardware


def extract_article_number(lines: list[str]) -> str | None:
    for line in lines:
        m = re.search(r"AA-(\d{6,10}-\d+)", line)
        if m:
            return m.group(1)
    return None


def extract_steps(pages: list[list[str]]) -> list[dict]:
    """Best-effort step sequence: page footers advance; step numerals and part
    references appear in the body. We record, per manual page, the step numbers
    seen and the part/quantity tokens — enough to reconstruct step->parts flow
    with the rendered page images as ground truth."""
    steps = []
    for page_lines in pages:
        text = " ".join(page_lines)
        article = extract_article_number(page_lines)
        nums = [t for t in re.findall(r"\b(\d{1,2})\b(?!\d)", text) if 1 <= int(t) <= 30]
        step_marks = sorted({int(n) for n in nums if int(n) <= 20})
        parts = sorted({t for t in re.findall(r"\b(\d{6}(?:\d{2})?)\b", text) if PART_RE.match(t)})
        quants = sorted({int(q) for q in re.findall(r"\b(\d{1,2})x\b", text)})
        if step_marks or parts:
            steps.append({
                "page": len(steps) + 1,
                "stepMarks": step_marks,
                "partNumbers": parts,
                "quantities": quants,
                "articleFooter": article,
            })
    return steps


def extract_manual_reference(pdf: Path, hardware_page: int = 3) -> dict:
    """Run the full extraction on a PDF path and return the reference dict.

    Raises RuntimeError on unreadable PDF or missing poppler. Importable from
    the backend (scripts/ is on sys.path via backend/server.py).
    """
    if shutil.which("pdftotext") is None:
        raise RuntimeError("pdftotext (poppler-utils) is required for manual ingestion")
    n = page_count(pdf)
    if n == 0:
        raise RuntimeError(f"could not read page count from {pdf}")

    first_pages = pdftotext_pages(pdf, 1, min(4, n))
    product_name = first_pages[0][0].strip() if first_pages and first_pages[0] else pdf.stem
    article = None
    for pl in first_pages:
        article = article or extract_article_number(pl)

    hardware_lines = pdftotext_pages(pdf, hardware_page, hardware_page)[0]
    hardware = extract_hardware(hardware_lines)

    body_pages = pdftotext_pages(pdf, hardware_page + 1, n)
    body_pages = [p for p in body_pages if not any("Inter IKEA Systems" in l for l in p)]
    steps = extract_steps(body_pages)

    return {
        "source": {
            "product": product_name,
            "articleNumber": article,
            "pdf": pdf.name,
            "pdfPages": n,
            "extraction": "pdftotext text layer (poppler); no OCR",
        },
        "hardware": hardware,
        "hardwareTotals": {
            "distinctParts": len(hardware),
            "totalPieces": sum(h["quantity"] for h in hardware),
        },
        "stepFlow": steps,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("pdf", type=Path)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--hardware-page", type=int, default=3)
    ap.add_argument("--render-pages", action="store_true",
                    help="also render every page to PNG next to the output")
    args = ap.parse_args()

    if shutil.which("pdftotext") is None:
        print("error: pdftotext (poppler-utils) is required", file=sys.stderr)
        return 2

    n = page_count(args.pdf)
    if n == 0:
        print(f"error: could not read page count from {args.pdf}", file=sys.stderr)
        return 2

    result = extract_manual_reference(args.pdf, args.hardware_page)
    result["source"]["pdf"] = (
        str(args.pdf.relative_to(args.out.parent.parent.parent))
        if args.out.parent.parent.parent in args.pdf.parents
        else args.pdf.name
    )
    result["retrieved"] = "2026-12-05"
    result["notes"] = [
        "Quantities pair positionally with part numbers on the hardware page; verify against pages/<product>-<NN>.png renders.",
        "stepMarks are numerals detected in page text — IKEA numbering restarts per drawer/module, so use rendered pages as ground truth.",
        "Part numbers are IKEA global article codes; they match the partCode fields used in web/public/cache/repairs/manifest.json.",
    ]

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {args.out}: {len(result['hardware'])} hardware parts, {len(result['stepFlow'])} step pages")

    if args.render_pages:
        pages_dir = args.out.parent / "pages"
        pages_dir.mkdir(exist_ok=True)
        subprocess.run(["pdftoppm", "-r", "80", "-png", str(args.pdf), str(pages_dir / product_name.lower())], check=True)
        print(f"rendered pages to {pages_dir}/")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
