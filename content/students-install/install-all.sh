#!/usr/bin/env bash
# Installs the "30 tools for Claude Code" kit for the whole computer (~/.claude).
# Run in Terminal on Mac or Linux:  bash install-all.sh
# Requires Node.js 18+ and git.

set -u
ok=(); failed=()

need() { command -v "$1" >/dev/null 2>&1 || { echo "חסר $1. התקינו אותו ונסו שוב."; exit 1; }; }
need node; need npx; need git

add() { # add <source> [extra args...]
  echo; echo "▶ $1"
  if npx -y skills add "$@" -g -a claude-code -y < /dev/null; then ok+=("$1"); else failed+=("$1"); fi
}

# צוות 1: הבנייה
add obra/superpowers
add mattpocock/skills
add DietrichGebert/ponytail
add bmad-code-org/BMAD-METHOD/skills/core-tools --skill '*'
add bmad-code-org/BMAD-METHOD/skills/method --skill '*'

# צוות 2: העיצוב
add Leonxlnx/taste-skill
add nextlevelbuilder/ui-ux-pro-max-skill
add pbakaus/impeccable
add tt-a1i/archify
add KnowifyLab/Understand-Anything
add cathrynlavery/diagram-design

# צוות 3: המחקר
add morluto/rea --skill reverse-engineer-anything
add Graphify-Labs/graphify
add Panniantong/Agent-Reach
add career-ops-hq/career-ops
add headroomlabs-ai/headroom
add mvanhorn/last30days-skill

# צוות 4: התוכן
add anthropics/skills
add heygen-com/hyperframes
add hugohe3/ppt-master
add blader/humanizer
add coreyhaines31/marketingskills

# צוות 5: התפעול
add affaan-m/ECC/.agents/skills --skill '*'
add affaan-m/ECC/skills/search-first
add multica-ai/andrej-karpathy-skills
add JuliusBrussee/caveman
add thedotmack/claude-mem
add ayghri/i-have-adhd

# בונוס: מוצא ומתקין סקילים חדשים לפי בקשה
add vercel-labs/skills --skill find-skills

# GSD: פקודות /gsd, סוכנים ובדיקות אוטומטיות
echo; echo "▶ GSD"
if npx -y get-shit-done-cc@latest --claude --global < /dev/null; then ok+=("GSD"); else failed+=("GSD"); fi

# GStack: התקנה רשמית (מורידה גם את Bun אם חסר)
echo; echo "▶ GStack"
if [ -d "$HOME/.claude/skills/gstack/.git" ]; then
  git -C "$HOME/.claude/skills/gstack" pull -q --ff-only || true
else
  git clone -q --single-branch --depth 1 https://github.com/garrytan/gstack.git "$HOME/.claude/skills/gstack"
fi
if (cd "$HOME/.claude/skills/gstack" && ./setup --yes < /dev/null); then ok+=("GStack"); else failed+=("GStack"); fi

echo
echo "════════════════════════════════"
echo "הותקנו בהצלחה: ${#ok[@]}"
if [ ${#failed[@]} -gt 0 ]; then
  echo "נכשלו (אפשר להריץ את הסקריפט שוב):"
  printf '  - %s\n' "${failed[@]}"
fi
echo "סגרו ופתחו מחדש את Claude Code כדי שהכלים ייטענו."
