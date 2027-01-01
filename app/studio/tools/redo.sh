#!/bin/bash
# re-runs what all.sh could not finish, in small parts, two at a time: bash tools/redo.sh old.txt new.txt
cd "$(dirname "$0")/.."; O="$(pwd -W 2>/dev/null || pwd)/out"; mkdir -p "$O"; : > "$2"
grep "NOT DONE" "$1" | cut -d' ' -f1 | while read -r n; do s=""; [[ $n == *_stress_1 ]] && s="&stress=1"; b=${n#a_}; b=${b%_stress_1}
 case $b in set_*) for p in 0:9 9:18 18:27 27:60; do echo "set=${b#set_}&from=${p%:*}&to=${p#*:}$s"; done;; pack_*) q=${b#pack_}; k=${q%%_*}; f=${q#*_from_}; f=${f%%_*}; for i in 0 9; do echo "pack=$k&from=$((f+i))&to=$((f+i+9))$s"; done;; esac; done |
LOG=9000 LIMIT=110000 xargs -P 2 -I{} bash -c 'q="{}"; n=r_$(echo "$q" | tr -c "a-z0-9\n" _); r=$(node tools/shots.mjs '$O' "$n|$q&cols=4&w=640&at=1&audit=1|2584" 2>&1); { echo "== $q"; echo "$r" | grep -E "boards,|left [1-9]|NOT DONE|TIMEOUT|rror" | cut -c1-400; } >> '"$2"
echo ALLDONE >> "$2"
