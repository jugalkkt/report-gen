import re
import fitz  # PyMuPDF


def extract_pdf_metadata(file_bytes: bytes) -> dict:
    try:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        meta = doc.metadata

        first_page_lines: list[str] = []
        if len(doc) > 0:
            text = doc[0].get_text()
            first_page_lines = [l.strip() for l in text.split("\n") if l.strip()]

        # Title: PDF metadata, then fall back to first non-empty line
        title = meta.get("title", "").strip() or None
        if not title and first_page_lines:
            title = first_page_lines[0][:200]

        authors = meta.get("author", "").strip() or None

        # Year: scan creation date + top lines of first page
        search_text = meta.get("creationDate", "") + " ".join(first_page_lines[:15])
        year_match = re.search(r"\b(19|20)\d{2}\b", search_text)
        year = int(year_match.group()) if year_match else None

        doc.close()
        return {"title": title, "authors": authors, "year": year}
    except Exception:
        return {"title": None, "authors": None, "year": None}
