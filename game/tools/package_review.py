"""Package an already-built deployment and local review material. Python 3 stdlib only."""
from pathlib import Path
from html import escape
from zipfile import ZipFile, ZIP_DEFLATED
from io import StringIO
import argparse, csv, hashlib, json, subprocess

root = Path(__file__).resolve().parents[2]
dist = root / "game/dist"
args = argparse.ArgumentParser()
args.add_argument("output", type=Path)
out = args.parse_args().output
head = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
voices = json.loads((root / "game/src/voices.json").read_text("utf8"))
voices = [c for c in voices if c["language"] == "en-US"]
assert not list((dist / "audio").glob("ar.*.mp3"))
assert (dist / "sw.js").is_file() and (dist / "index.html").is_file()
assert len({c["id"] for c in voices}) == len(voices)
rows = []
worksheet = StringIO()
writer = csv.writer(worksheet)
writer.writerow(["Clip ID", "Language", "Purpose", "Script", "Reviewer result", "Correction requested"])
for clip in sorted(voices, key=lambda c: (c["language"] != "en-US", c["purpose"], c["id"])):
    assert (dist / clip["file"]).is_file()
    ident, lang, purpose, script = (clip[k] for k in ("id", "language", "purpose", "script"))
    writer.writerow([ident, lang, purpose, script, "", ""])
    rows.append('<li><p dir="auto">%s</p><small>%s · %s · %s</small><br><audio controls preload="none" src="game/%s"></audio></li>' % tuple(escape(s, quote=True) for s in (script, lang, purpose, ident, clip["file"])))
review = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Takka listening review</title><style>body{font:1rem/1.6 system-ui;max-width:48em;margin:auto;padding:1rem;color:#213344}li{padding:1rem;border-bottom:1px solid #ccc}audio{max-width:100%}p{font-size:1.3em}</style><h1>Takka listening review</h1><p>Play each recording and compare it with its script. Record your result against the clip ID in listening.csv. Leave unheard clips blank. English appears first.</p><ol>""" + "".join(rows) + "</ol></html>"
readme = """Takka 2.0 reviewer package
Extract the complete ZIP before use.
For pronunciation review open listen.html directly. Record findings in listening.csv.
For gameplay serve the game folder over HTTPS or from localhost. With Python 3 installed run:
  python -m http.server 8765 --bind 127.0.0.1 --directory game
Open http://127.0.0.1:8765 and wait for the offline-ready footer before disconnecting.
Use the same browser and URL for later sessions. Use a test profile without identifying details.
Android USB option, on your own device with USB debugging authorized:
  adb reverse tcp:8765 tcp:8765
Open http://localhost:8765 on the device. Install the offline cache before disconnecting the cable.
Follow BLOCKERS.md for the device and human test protocol. No review is implied by receipt of this package.
Source revision: """ + head + "\n"
with ZipFile(out, "x", compression=ZIP_DEFLATED, compresslevel=4) as z:
    for file in sorted(dist.rglob("*")):
        if file.is_file():
            z.write(file, "game/" + file.relative_to(dist).as_posix())
    z.write(root/"docs/BLOCKERS.md", "BLOCKERS.md")
    z.writestr("listen.html", review)
    z.writestr("listening.csv", worksheet.getvalue().encode("utf-8-sig"))
    z.writestr("README.txt", readme)
with ZipFile(out) as z:
    assert z.testzip() is None
    for file in dist.rglob("*"):
        if file.is_file():
            assert z.read("game/" + file.relative_to(dist).as_posix()) == file.read_bytes()
print(ascii(str(out)), len(voices), "clips; verified SHA-256", hashlib.sha256(out.read_bytes()).hexdigest())
