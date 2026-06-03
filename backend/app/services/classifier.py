from pathlib import Path

FIGURE_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tiff", ".webp"}
DATA_EXTS = {".csv", ".xlsx", ".xls"}
TEMPLATE_KEYWORDS = {"template", "form", "style", "format"}


def classify_file(filename: str) -> str:
    path = Path(filename)
    ext = path.suffix.lower()
    name_lower = path.stem.lower()

    if ext in FIGURE_EXTS:
        return "figure"
    if ext in DATA_EXTS:
        return "data"
    if ext == ".tex":
        return "template"
    if ext == ".pdf":
        if any(kw in name_lower for kw in TEMPLATE_KEYWORDS):
            return "template"
        return "reference"

    return "reference"
