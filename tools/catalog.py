"""Scarica l'elenco dei video di Grandpa Kitchen (id, titolo, durata) e controlla se sono incorporabili."""
import json
import subprocess
import urllib.request
import urllib.error
from concurrent.futures import ThreadPoolExecutor

CHANNEL = "https://www.youtube.com/@GrandpaKitchen/videos"

raw = subprocess.run(
    ["yt-dlp", "--flat-playlist", "-J", CHANNEL],
    capture_output=True, text=True, check=False,
)
if raw.returncode != 0:
    print(raw.stderr[-3000:])
data = json.loads(raw.stdout) if raw.stdout.strip() else {"entries": []}
entries = [e for e in data.get("entries", []) if e and e.get("id")]
print("video trovati:", len(entries))


def oembed(vid):
    url = f"https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v={vid}"
    try:
        with urllib.request.urlopen(url, timeout=20) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception:
        return 0


with ThreadPoolExecutor(12) as ex:
    codes = list(ex.map(oembed, [e["id"] for e in entries]))

with open("out/catalog.tsv", "w", encoding="utf-8") as f:
    for e, c in zip(entries, codes):
        title = (e.get("title") or "").replace("\t", " ").replace("\n", " ")
        f.write(f"{e['id']}\t{e.get('duration') or ''}\t{c}\t{e.get('view_count') or ''}\t{title}\n")
print("fatto")
