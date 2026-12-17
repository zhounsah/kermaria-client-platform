"""Check actual PDF destinations after export, not just the HTML source. Requires pypdf."""
import json
from pathlib import Path
from pypdf import PdfReader

root = Path("out/bundle")
profile = json.loads(Path("generated/profile.json").read_text(encoding="utf-8"))
cases = profile.get("e5", {}).get("cases", [])
for file in sorted(root.glob("*.pdf")):
    pdf = PdfReader(file)
    is_e5 = file.stem in ("e5-fr", "e5-en")
    if not is_e5:
        assert len(pdf.pages) == 1, file.name
    dests = {str(k).lstrip("/"): v for k, v in pdf.named_destinations.items()}
    for n, page in enumerate(pdf.pages):
        found = set()
        for ref in page.get("/Annots", []):
            annot = ref.get_object()
            if annot.get("/Subtype") != "/Link":
                continue
            action = annot.get("/A", {})
            uri = str(action.get("/URI", ""))
            assert not uri.startswith(("http://127.", "http://localhost", "file:")), file.name
            name = annot.get("/Dest", action.get("/D"))
            if not name:
                assert uri, (file.name, n, "empty link")
                continue
            key = str(name).lstrip("/")
            assert key in dests, (file.name, n + 1, key)
            target = pdf.get_destination_page_number(dests[key])
            assert target is not None and 0 <= target < len(pdf.pages)
            found.add(key)
            if is_e5 and 1 <= n <= len(cases):
                assert target > len(cases), (file.name, n + 1, key, target)
        if is_e5 and n == 0:
            assert found == {c["id"] for c in cases}
        if is_e5 and 1 <= n <= len(cases):
            case = cases[n - 1]
            assert pdf.get_destination_page_number(dests[case["id"]]) == n
            expected = {case["id"] + "-p" + str(m[2]) for m in case["matches"]}
            assert found == expected, (file.name, case["id"], found, expected)
    if is_e5:
        print(file.name, len(cases), "records,", sum(len(c["matches"]) for c in cases), "matches,", len(pdf.pages), "pages")
if cases:
    assert all((root / f"e5-{lang}.pdf").exists() for lang in ("fr", "en"))
print(len(list(root.glob("*.pdf"))), "PDF files checked")
