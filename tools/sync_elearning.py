"""Fetch the eLearning UTM (Moodle) calendar export and write data/elearning.json.
The calendar URL is private: it is read from the MOODLE_ICS_URL secret, never stored in the repo."""
import os, re, json, sys, urllib.request, datetime as dt

URL = os.environ.get("MOODLE_ICS_URL", "").strip()
if not URL:
    sys.exit("MOODLE_ICS_URL secret is not set")
raw = urllib.request.urlopen(urllib.request.Request(URL, headers={"User-Agent": "jombelajartch-sync"}), timeout=60).read().decode("utf-8", "replace")
raw = re.sub(r"\r?\n[ \t]", "", raw)  # unfold lines

def unesc(s):
    return s.replace("\\n", " ").replace("\\,", ",").replace("\\;", ";").replace("\\\\", "\\").strip()

def when(v):
    v = v.split(":")[-1]
    if v.endswith("Z"):
        return dt.datetime.strptime(v, "%Y%m%dT%H%M%SZ").replace(tzinfo=dt.timezone.utc)
    if "T" in v:  # floating time: treat as Malaysia time
        return dt.datetime.strptime(v, "%Y%m%dT%H%M%S").replace(tzinfo=dt.timezone(dt.timedelta(hours=8)))
    return dt.datetime.strptime(v, "%Y%m%d").replace(tzinfo=dt.timezone(dt.timedelta(hours=8)))

now = dt.datetime.now(dt.timezone.utc)
items = []
for block in re.findall(r"BEGIN:VEVENT(.*?)END:VEVENT", raw, re.S):
    f = {}
    for line in block.strip().splitlines():
        if ":" not in line:
            continue
        k, v = line.split(":", 1)
        f[k.split(";")[0]] = (line if k.startswith("DTSTART") or k.startswith("DTEND") else v)
    if "DTSTART" not in f:
        continue
    start = when(f["DTSTART"])
    if start < now - dt.timedelta(days=14):
        continue
    title = unesc(f.get("SUMMARY", "Event"))
    cat = unesc(f.get("CATEGORIES", ""))
    m = re.search(r"[A-Z]{4}\d{4}", cat + " " + title)
    low = title.lower()
    typ = "exam" if re.search(r"\b(test|exam|peperiksaan|ujian)\b", low) else "quiz" if "quiz" in low or "kuiz" in low else "assign" if re.search(r"due|hantar|submission|assignment|tugasan|lab", low) else "event"
    end = when(f["DTEND"]) if "DTEND" in f else None
    items.append({
        "id": "el-" + re.sub(r"[^A-Za-z0-9]", "", f.get("UID", title))[:40],
        "s": m.group(0) if m else (cat.split("-")[0] if cat else "Lain"),
        "type": typ,
        "title": re.sub(r"\s+is due$", "", title),
        "start": start.isoformat(),
        "end": end.isoformat() if end and end > start else None,
        "status": "pending",
        "auto": True,
    })
items.sort(key=lambda x: x["start"])
out = {"synced": now.isoformat(timespec="minutes"), "items": items}
os.makedirs("data", exist_ok=True)
old = None
try:
    old = json.load(open("data/elearning.json"))
except Exception:
    pass
if old and old.get("items") == items:
    print("No change in events")
    sys.exit(0)
json.dump(out, open("data/elearning.json", "w"), ensure_ascii=False, indent=1)
print(f"Wrote {len(items)} events")
