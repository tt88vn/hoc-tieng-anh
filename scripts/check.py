"""Kiểm tra trước khi deploy: file cần thiết có đủ, JSON hợp lệ, JavaScript không lỗi cú pháp."""
import json, pathlib, re, subprocess, sys, tempfile

site = pathlib.Path(__file__).resolve().parent.parent / "site"
errors = []

JS = ["config.js", "data-grammar.js", "data-talk.js", "data-vocab.js", "data-sounds.js", "data-dialogues.js", "app.js"]
for f in ["index.html", "sw.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"] + ["js/" + j for j in JS]:
    if not (site / f).exists():
        errors.append(f"Thiếu file: site/{f}")

try:
    json.loads((site / "manifest.webmanifest").read_text(encoding="utf-8"))
except Exception as e:
    errors.append(f"manifest.webmanifest không hợp lệ: {e}")

html = (site / "index.html").read_text(encoding="utf-8")
if not html.lstrip().lower().startswith("<!doctype html>"):
    errors.append("index.html phải bắt đầu bằng <!DOCTYPE html>")

scripts = re.findall(r"<script>(.*?)</script>", html, re.S) + [(site / "sw.js").read_text(encoding="utf-8")] + [(site / "js" / j).read_text(encoding="utf-8") for j in JS if (site / "js" / j).exists()]
for i, code in enumerate(scripts):
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as t:
        t.write(code)
    r = subprocess.run(["node", "--check", t.name], capture_output=True, text=True)
    if r.returncode:
        errors.append(f"Lỗi cú pháp JavaScript ở script số {i + 1}:\n{r.stderr}")

if errors:
    print("\n".join(errors))
    sys.exit(1)
print(f"OK: {len(scripts)} script hợp lệ, đủ file.")
