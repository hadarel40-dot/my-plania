#!/usr/bin/env bash
# gstack skills look for their tools under ~/.claude/skills/gstack.
# Cloud sessions start with an empty home, so point it at the repo copy.
src="$CLAUDE_PROJECT_DIR/.claude/skills/gstack"
dst="$HOME/.claude/skills/gstack"
[ -d "$src" ] || exit 0
[ -e "$dst" ] && exit 0
mkdir -p "$HOME/.claude/skills" && ln -s "$src" "$dst"
exit 0
