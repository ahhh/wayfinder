#!/usr/bin/env python3
"""Assemble the single-file index.html from src/ and data/.

    python3 -I tools/build.py

The rules data (about 14 MB of JSON) is gzip-compressed and inlined as base64,
then unpacked in the browser with DecompressionStream. The result is one file
that works opened straight from disk, with no server.
"""
import base64
import glob
import gzip
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACKS = ["core", "feats", "spells", "items", "npcs"]


def read(*parts):
    with open(os.path.join(ROOT, *parts), encoding="utf8") as f:
        return f.read()


def packed(name):
    data = json.loads(read("data", f"{name}.json"))
    raw = json.dumps(data, separators=(",", ":"), ensure_ascii=False).encode("utf8")
    return base64.b64encode(gzip.compress(raw, 9, mtime=0)).decode("ascii"), len(raw)


def main():
    scripts = sorted(glob.glob(os.path.join(ROOT, "src", "js", "*.js")))
    js = "\n".join(read("src", "js", os.path.basename(p)) for p in scripts)
    if "</script" in js.lower():
        print("refusing to inline: a source file contains </script", file=sys.stderr)
        return 1
    blobs, sizes = [], {}
    for n in PACKS:
        b64, raw = packed(n)
        blobs.append(f'"{n}":"{b64}"')
        sizes[n] = (raw, len(b64))
    out = (
        read("src", "head.html")
        + read("src", "styles.css")
        + "</style>\n</head>\n<body>\n"
        + read("src", "body.html")
        + "\n<script>window.__PF_DATA__={" + ",".join(blobs) + "};</script>\n"
        + "<script>\n" + js + "\n</script>\n</body>\n</html>\n"
    )
    dest = os.path.join(ROOT, "index.html")
    with open(dest, "w", encoding="utf8") as f:
        f.write(out)
    for n, (raw, b) in sizes.items():
        print(f"  {n:6} {raw / 1024:7.0f} KB json -> {b / 1024:6.0f} KB inline")
    print(f"wrote {os.path.relpath(dest, ROOT)}  ({len(out.encode('utf8')) / 1024 / 1024:.1f} MB, {len(scripts)} scripts)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
