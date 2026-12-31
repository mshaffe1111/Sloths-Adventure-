#!/bin/bash
# waits for 0.10.25's APK run, then reads the release and the file itself: name, bytes, checksum, zip whole
R=repos/mshaffe1111/sloths-adventure-; RUN=51837865755; O=/tmp/claude-0/s/814435744300/scratchpad/apk25; mkdir -p $O
while true; do s=$(gh api $R/actions/runs/$RUN --jq '"\(.status) \(.conclusion)"' 2>/dev/null); case "$s" in completed*) break;; esac; sleep 30; done
echo "run: $s"; TZ=America/New_York date '+%-I:%M %p'
gh api "$R/releases?per_page=3" --jq '.[]|"release \(.tag_name) \(.name) draft \(.draft) made \(.created_at) published \(.published_at) on \(.target_commitish)", (.assets[]|"  \(.id) \(.name) \(.size) \(.state) \(.digest) \(.content_type) \(.browser_download_url)")'
id=$(gh api "$R/releases?per_page=5" --jq '[.[].assets[]|select(.name|startswith("sloths-adventure-0.10.25"))][0].id//""'); [ -z "$id" ] && { echo "NO APK NAMED 0.10.25"; exit 0; }
gh api -H "Accept: application/octet-stream" $R/releases/assets/$id > $O/a.apk && ls -l $O/a.apk && sha256sum $O/a.apk && (unzip -tqq $O/a.apk && echo "zip whole")
unzip -l $O/a.apk | tail -1; TZ=America/New_York date '+%-I:%M %p'
unzip -l $O/a.apk | grep -E 'assets/public/(index.html|assets/index.*js)' | head; f=$(unzip -l $O/a.apk | grep -oE 'assets/public/assets/index[^ ]*js' | head -20); for x in $f; do unzip -p $O/a.apk $x | grep -oE '0\.10\.(1[5-9]|2[0-9])' | sort | uniq -c | sed "s|^|$x: |"; done
