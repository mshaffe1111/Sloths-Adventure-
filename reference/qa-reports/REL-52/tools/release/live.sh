#!/bin/bash
# live.sh: what the website is served from (the gh-pages branch) and whether GitHub has put it out; the site itself cannot be opened from this session (network settings)
R=repos/mshaffe1111/sloths-adventure-; P=$(gh api $R/branches/gh-pages --jq .commit.sha); echo "gh-pages: $(gh api $R/commits/$P --jq '[.sha[0:9],.commit.message,.commit.committer.date]|join(" | ")' | head -1)"
T=$(gh api "$R/git/trees/$P?recursive=1" --jq '.tree[]|select(.path|test("^assets/index.*js$|^index.html$|^version"))|[.path,.sha,(.size|tostring)]|join(" ")'); echo "$T" | head -5
echo "$T" | while read f s z; do gh api $R/git/blobs/$s --jq .content | base64 -d 2>/dev/null | grep -oE '0\.10\.(1[5-9]|2[0-9])' | sort | uniq -c | sed "s|^|$f: |"; done
gh api "$R/actions/runs?per_page=30" --jq '.workflow_runs[]|select(.name|test("pages build"))|[.name,.head_sha[0:9],.status,.conclusion//"",.created_at]|join(" | ")' | head -2
