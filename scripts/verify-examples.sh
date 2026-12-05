#!/usr/bin/env bash
# Compile every example app in the skills with an Exact checkout's `contract` CLI, and forma-check each app.forma.
#   EXACT=<path to an expo/exact checkout with target/debug/contract built> scripts/verify-examples.sh
# Build the CLI once in the checkout with: cargo build -p contract --bin contract
set -u
root="$(cd "$(dirname "$0")/.." && pwd)"
exact="${EXACT:-}"
contract="${CONTRACT:-${exact:+$exact/target/debug/contract}}"
if [ -z "$contract" ] || [ ! -x "$contract" ]; then
  echo "set EXACT=<exact checkout> (with target/debug/contract built) or CONTRACT=<contract binary>" >&2
  exit 2
fi
[ -n "$exact" ] && echo "Exact: $(git -C "$exact" log -1 --format='%h %cs' 2>/dev/null || echo "$exact")"

fail=0
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
for app in "$root"/plugins/*/skills/*/references/examples/*/; do
  name="${app#"$root"/plugins/}"
  dir="$work/$(echo "$name" | tr '/' '_')"
  mkdir -p "$dir" && cp -R "$app". "$dir"/
  out="$( (cd "$dir" && "$contract" build app.contract --json) 2>&1)"
  errors="$(printf '%s' "$out" | grep -o '"severity":"error"' | wc -l | tr -d ' ')"
  warnings="$(printf '%s' "$out" | grep -o '"severity":"warning"' | wc -l | tr -d ' ')"
  if [ "$errors" != "0" ] || ! printf '%s' "$out" | grep -q '^\['; then
    echo "FAIL  $name ($errors errors)"; printf '%s\n' "$out" | head -c 2000; echo; fail=1
  else
    echo "ok    $name ($warnings warnings)"
  fi
  if [ -f "$dir/app.forma" ]; then
    if f="$("$contract" forma check "$dir" 2>&1)"; then echo "ok    ${name}app.forma: $f"; else echo "FAIL  ${name}app.forma"; echo "$f"; fail=1; fi
  fi
done
exit $fail
