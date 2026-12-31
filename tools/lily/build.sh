#!/usr/bin/env bash
# builds public/lily/lily.wasm from the lily repo, which should sit next to this one
#   --hook    also rebuild after every commit in the lily repo
#   --ported  shaders.ts now matches lily's src/render
set -euo pipefail
# git sets these inside hooks
unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE
here=$(cd "$(dirname "$0")" && pwd)
lily=$(cd "${LILY_DIR:-$here/../../../lily}" && pwd)
render_hash() {
  find "$lily/src/render" -name '*.blood' ! -name '*_tests.blood' -print0 |
    sort -z | xargs -0 cat | sha256sum | cut -d' ' -f1
}

case "${1:-}" in
  --ported)
    render_hash >"$here/render.sha256"
    exit
    ;;
  --hook)
    hook=$(git -C "$lily" rev-parse --path-format=absolute --git-path hooks)/post-commit
    if [ -e "$hook" ] && ! grep -q 'tools/lily/build.sh' "$hook"; then
      echo "$hook already exists, not touching it" >&2
      exit 1
    fi
    printf '#!/usr/bin/env bash\n"%s" || echo "lily: the portfolio copy was not updated"\n' \
      "$here/build.sh" >"$hook"
    chmod +x "$hook"
    echo "installed $hook"
    ;;
esac

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -r "$lily/src" "$here/package.blood" "$work/"
rm "$work/src/main.blood"
find "$work/src" -name '*_tests.blood' -delete
cp "$here/web.blood" "$work/src/"
cd "$work"
blood build lily --release --target wasm32-unknown-unknown --emit cdylib -o lily.wasm
install -m 644 lily.wasm "$here/../../public/lily/lily.wasm"
echo "lily: updated the portfolio's lily.wasm"
if [ "$(render_hash)" != "$(cat "$here/render.sha256" 2>/dev/null)" ]; then
  echo "lily: src/render changed. copy the change into components/projects/lily/shaders.ts, then run $here/build.sh --ported"
fi
