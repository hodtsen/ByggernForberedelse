#!/usr/bin/env bash
# Bygger nettsiden og publiserer dist/ til grenen gh-pages (GitHub Pages: «Deploy from a branch» → gh-pages / root).
set -euo pipefail
cd "$(dirname "$0")/.."
npx vite build
REMOTE=$(git remote get-url origin)
rm -rf /tmp/byggern-deploy && cp -r dist /tmp/byggern-deploy
cd /tmp/byggern-deploy
git init -q -b gh-pages
git add -A
git -c user.name="${GIT_AUTHOR_NAME:-deploy}" -c user.email="${GIT_AUTHOR_EMAIL:-deploy@localhost}" commit -q -m "Publiser $(date -u +%Y-%m-%dT%H:%MZ)"
git push -f "$REMOTE" gh-pages:gh-pages
