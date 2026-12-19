#!/usr/bin/env bash
# Install the cocosairjs game skills into an agent host's skills directory.
#
#   ./install.sh --claude     -> ~/.claude/skills
#   ./install.sh --codex      -> ~/.agents/skills
#   ./install.sh --all        -> both
#   add --force to overwrite same-named skills (default: skip and report)
set -euo pipefail

cd "$(dirname "$0")"

targets=()
force=0
for arg in "$@"; do
    case "$arg" in
        --claude) targets+=("$HOME/.claude/skills") ;;
        --codex) targets+=("$HOME/.agents/skills") ;;
        --all) targets+=("$HOME/.claude/skills" "$HOME/.agents/skills") ;;
        --force) force=1 ;;
        *)
            echo "unknown argument: $arg" >&2
            echo "usage: ./install.sh [--claude|--codex|--all] [--force]" >&2
            exit 2
            ;;
    esac
done
if [ "${#targets[@]}" -eq 0 ]; then
    echo "usage: ./install.sh [--claude|--codex|--all] [--force]" >&2
    exit 2
fi

for dest_root in "${targets[@]}"; do
    mkdir -p "$dest_root"
    for skill_dir in skills/*/; do
        name="$(basename "$skill_dir")"
        dest="$dest_root/$name"
        if [ -e "$dest" ] && [ "$force" -ne 1 ]; then
            echo "skip (exists, use --force to overwrite): $dest"
            continue
        fi
        rm -rf "$dest"
        # Copy the skill tree, excluding build artifacts from the scaffold.
        mkdir -p "$dest"
        (cd "$skill_dir" && tar cf - \
            --exclude=node_modules --exclude=dist --exclude=test-results \
            --exclude=playwright-report --exclude='*.tgz' .) | (cd "$dest" && tar xf -)
        echo "installed: $dest"
    done
done
