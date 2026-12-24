# bird.py's parts to paper-bird.webp + .json:  bash pack.sh <parts dir>
cd "$(dirname "$0")" && PARTS=$1 python3 bird.py | tail -1 && python3 ../w7-paint/atlas.py $1 paper-bird $(python3 -c "import json; print(*json.load(open('$1/boxes.json')))")
