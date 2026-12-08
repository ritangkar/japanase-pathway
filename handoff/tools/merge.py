#!/usr/bin/env python3
"""Merges handoff/part-0N-*.json into handoff/handoff.json.

Rules: every part must carry the same projectId and specVersion; top-level keys (other than _meta) must not collide.
Run from the repo root: python3 handoff/tools/merge.py
"""
import json
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parents[1]
parts = sorted(OUT.glob("part-0*.json"))
if not parts:
    sys.exit("no parts found")

merged, manifest = {}, []
pid = ver = total = None
for p in parts:
    data = json.loads(p.read_text(encoding="utf-8"))
    meta = data.pop("_meta")
    pid = pid or meta["projectId"]
    ver = ver or meta["specVersion"]
    total = total or meta["totalParts"]
    if meta["projectId"] != pid or meta["specVersion"] != ver:
        sys.exit(f"{p.name}: projectId or specVersion mismatch")
    for k, v in data.items():
        if k in merged:
            sys.exit(f"{p.name}: duplicate top-level key {k}")
        merged[k] = v
    manifest.append({"part": meta["part"], "file": p.name, "keys": sorted(data.keys())})

if len(parts) != total:
    sys.exit(f"expected {total} parts, found {len(parts)}")

result = {"project_id": pid, "spec_version": ver, "parts": manifest, **merged}
(OUT / "handoff.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("merged", len(parts), "parts ->", OUT / "handoff.json")
