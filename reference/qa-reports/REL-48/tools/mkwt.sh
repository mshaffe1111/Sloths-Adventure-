#!/bin/bash
# mkwt.sh <dir> <sha>: a worktree without reference/ pictures (disk), node_modules linked to the main checkout's
set -e
D=$1; H=$2; R=/home/user/Sloths-Adventure-
cd $R
git worktree add -q --no-checkout --detach "$D" "$H"
cd "$D"
git sparse-checkout set --no-cone '/*' '!/reference/**/*.png' '!/reference/**/*.jpg' '!/reference/**/*.jpeg' '!/reference/**/*.webm' '!/reference/**/*.mp4' '!/reference/**/*.gif' '!/reference/**/*.webp' >/dev/null
git checkout -q --detach "$H"
ln -sfn $R/node_modules node_modules
echo "wt $D at $(git rev-parse --short HEAD), $(du -sh --exclude=.git . | cut -f1)"
