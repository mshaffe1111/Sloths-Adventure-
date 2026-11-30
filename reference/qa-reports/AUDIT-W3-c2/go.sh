#!/bin/bash
# go.sh <stage...>: roll each stage's starting code (codes-trim.txt) on World 3's REAL pool, 8 seeds x both, alone in turn
cd "$(dirname "$0")/wt"
for st in "$@"; do
  C=$(grep "^$st " ../codes-trim.txt | cut -d' ' -f2-)
  case $st in 3-7) tr=left;; *) tr=right;; esac
  s=$(date +%s); SEEDS=8 AUDIT_REAL=1 AUDIT_CAP=20 GEN2_DRAFT=$st AUDIT_STAGE=$st AUDIT_POOL=w3 AUDIT_CODE="$C" AUDIT_TRAVEL=$tr AUDIT_TREND=level timeout 1500 npx tsx tools/audit/raw.ts > ../out/$st-real.txt 2>&1
  echo "($st rolled in $(( $(date +%s)-s )) s on 0060fbd26, code: $C)" >> ../out/$st-real.txt
done
