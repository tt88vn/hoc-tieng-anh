"""Sinh site/js/data-vocab.js từ scripts/vocab.txt, kèm phiên âm IPA (Anh Mỹ)."""
import json, pathlib, re, warnings
warnings.filterwarnings("ignore")
import eng_to_ipa as ipa

here = pathlib.Path(__file__).parent
# Sửa các phiên âm mà thư viện ra sai hoặc chọn nhầm cách đọc
FIX = {"T-shirt":"ˈtiˌʃərt","museum":"mjuˈziəm","center":"ˈsɛntər","get":"gɛt","arrive":"əˈraɪv",
 "question":"ˈkwɛsʧən","twenty":"ˈtwɛnti","eleven":"ɪˈlɛvən","hundred":"ˈhəndrəd","Saturday":"ˈsætərˌdeɪ",
 "Sunday":"ˈsənˌdeɪ","weekend":"ˈwiˌkɛnd","engineer":"ˌɛnʤəˈnɪr","interview":"ˈɪntərˌvju",
 "restaurant":"ˈrɛstəˌrɑnt","company":"ˈkəmpəni","read":"rid","when":"wɛn","quiet":"ˈkwaɪət","hear":"hɪr",
 "poor":"pʊr","important":"ɪmˈpɔrtənt","already":"ɔlˈrɛdi","science":"ˈsaɪəns","aunt":"ænt","doctor":"ˈdɑktər",
 "lion":"ˈlaɪən","towel":"ˈtaʊəl","flower":"ˈflaʊər","and":"ænd","or":"ɔr","usually":"ˈjuʒuəli"}
topics, cur, seen = [], None, set()
for line in (here / "vocab.txt").read_text(encoding="utf-8").splitlines():
    line = line.strip()
    if not line: continue
    if line.startswith("#"):
        cur = {"name": line[1:].strip(), "words": []}; topics.append(cur); continue
    key, vi = line.split("|", 1)
    w = key.split("#")[0]
    if key in seen: raise SystemExit("Trùng từ: " + key)
    seen.add(key)
    p = FIX.get(w) or ipa.convert(w)
    if "*" in p: p = ""          # không có trong từ điển
    cur["words"].append([w, vi, p, key])
missing = [x[0] for t in topics for x in t["words"] if not x[2]]
out = here.parent / "site" / "js" / "data-vocab.js"
out.parent.mkdir(exist_ok=True)
out.write_text("// Tự sinh bởi scripts/gen_vocab.py. Mỗi từ: [từ, nghĩa, IPA, mã]\nwindow.VOCAB=" + json.dumps(topics, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print(sum(len(t["words"]) for t in topics), "từ,", len(topics), "chủ đề. Thiếu IPA:", missing)
