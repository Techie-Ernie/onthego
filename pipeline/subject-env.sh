# Sourced by the codex-*.sh helpers. Picks the folders for the subject in ONTHEGO_SUBJECT
# (physics | chemistry | biology, default physics; the same variable the TypeScript pipeline reads).
S="${ONTHEGO_SUBJECT:-physics}"; S="${S#h2-}"
case "$S" in physics|chemistry|biology) ;; *) echo "unknown ONTHEGO_SUBJECT '$S' (physics | chemistry | biology)" >&2; exit 1 ;; esac
export ONTHEGO_SUBJECT="h2-$S"
if [ "$S" = physics ]; then KB=pipeline/cache/agent-kb; OUT=data/agent-output
else KB="pipeline/cache/h2-$S/agent-kb"; OUT="data/agent-output/h2-$S"; fi