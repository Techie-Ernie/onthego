#!/usr/bin/env bash
# Run one key-based batch through the local Codex CLI.  Usage: pipeline/codex-batch.sh kb-14 [logdir]
set -euo pipefail
cd "$(dirname "$0")/.."
. pipeline/subject-env.sh
b="$1"; logdir="${2:-$KB/logs}"; mkdir -p "$logdir"
# done already (or taken by another worker): skip
if [ -s "$OUT/$b.json" ] || [ -e "$KB/$b/.claimed" ]; then echo "$b skip"; exit 0; fi
touch "$KB/$b/.claimed"
codex exec -s workspace-write --ephemeral -C "$PWD" -o "$logdir/$b.last.txt" \
  "Follow the instructions in pipeline/agent-instructions-key.md exactly, for batch \`$b\` (input: $KB/$b/batch.json). Look at every image with your image-viewing tool (view_image): the question PNGs and the answer-key page PNGs. Write the output JSON array to the \`output\` path in batch.json. Modify no other files and do not commit. End with the short report the instructions ask for." \
  < /dev/null > "$logdir/$b.log" 2>&1
node -e "const r=JSON.parse(require('fs').readFileSync('$OUT/$b.json','utf8'));console.log('$b', r.length, 'items')"
