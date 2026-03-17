#!/bin/zsh
set -euo pipefail
cd "/Users/daidai1117/Desktop/市场扫描/codex"
python3 scripts/build-standalone.py >/dev/null 2>&1 || python3 scripts/build-standalone.py
open index-standalone.html
