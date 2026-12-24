# pipe.py's parts to mill-pipe.webp + .json:  bash pack.sh <parts dir>
cd "$(dirname "$0")" && PARTS=$1 python3 pipe.py | tail -1 && python3 ../w7-paint/atlas.py $1 mill-pipe
