#!/usr/bin/env bash
# Installs the "30 tools for Claude Code" kit for the whole computer (~/.claude).
# Run in Terminal on Mac or Linux:  bash install-all.sh
# Requires Node.js 18+ and git.

set -u
ok=(); failed=(); manual=()

need() { command -v "$1" >/dev/null 2>&1 || { echo "חסר $1. התקינו אותו ונסו שוב."; exit 1; }; }
need node; need npx; need git

plugin() { # plugin <marketplace-repo> <plugin@marketplace>
  echo; echo "▶ $2"
  if command -v claude >/dev/null 2>&1; then
    if claude plugin marketplace add "$1" < /dev/null && claude plugin install "$2" < /dev/null; then ok+=("$2"); else failed+=("$2"); fi
  else
    manual+=("/plugin marketplace add $1" "/plugin install $2")
  fi
}

add() { # add <source> [extra args...]
  echo; echo "▶ $1"
  if npx -y skills add "$@" -g -a claude-code -y < /dev/null; then ok+=("$1"); else failed+=("$1"); fi
}

# צוות 1: הבנייה
add obra/superpowers
add mattpocock/skills
plugin DietrichGebert/ponytail ponytail@ponytail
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

# בונוס: מסמכים בעברית מימין לשמאל (PDF, Word, מצגות)
add hadarel40-dot/my-plania --skill rtl-hebrew-docs

# בונוס: ציון שיווקי לכל פוסט, רילס וסטורי ש-Claude כותב
add hadarel40-dot/my-plania --skill content-score

# בונוס: CodeBurn, לראות לאן הטוקנים הולכים (npx codeburn)
plugin getagentseal/codeburn codeburn@codeburn

# Graphify ו-Headroom הם כלים בפייתון, ומותקנים עם uv
if ! command -v uv >/dev/null 2>&1; then
  echo; echo "▶ uv"
  curl -LsSf https://astral.sh/uv/install.sh | sh
  export PATH="$HOME/.local/bin:$PATH"
fi
echo; echo "▶ Graphify"
if uv tool install graphifyy < /dev/null && graphify install < /dev/null; then ok+=("Graphify"); else failed+=("Graphify"); fi
echo; echo "▶ Headroom"
if uv tool install --python 3.13 "headroom-ai[all]" < /dev/null; then ok+=("Headroom"); else failed+=("Headroom"); fi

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
if [ ${#manual[@]} -gt 0 ]; then
  echo "בתוך Claude Code, הקלידו כל שורה כהודעה נפרדת:"
  printf '  %s\n' "${manual[@]}"
fi
echo "סגרו ופתחו מחדש את Claude Code כדי שהכלים ייטענו."
