#!/bin/bash
# every score set and picture pack through the layout checker, plain and overfilled, three at a time: bash tools/all.sh outfile
cd "$(dirname "$0")/.."; O="$(pwd -W 2>/dev/null || pwd)/out"; mkdir -p "$O"; set -- "$(cygpath -m "$1" 2>/dev/null || echo "$1")"; : > "$1"
J=""; for s in accounts civic comp earth idea lesson math messy new sci story tale world1 solid more5 more6 more7 more8 more9 more10 more11 more12 more13 more14 free plots5 fields solids2 motion shells webs odd chipmaps cells cold cold2 cold3 cold4 cold5 cold6; do J="$J set=$s"; done
for p in plates/*.js; do n=$(basename $p .js); J="$J pack=$n&from=0&to=18 pack=$n&from=18&to=36"; done
for x in $J; do echo "$x"; [ -z "$PLAIN" ] && echo "$x&stress=1"; done | LOG=9000 LIMIT=110000 xargs -P 3 -I{} bash -c 'q="{}"; n=a_$(echo "$q" | tr -c "a-z0-9\n" _); r=$(node tools/shots.mjs '$O' "$n|$q&cols=4&w=640&at=1&audit=1|2584" 2>&1); { echo "== $q"; echo "$r" | grep -E "boards,|left [1-9]|NOT DONE|TIMEOUT|stalled|rror|audit|over|off:|near|words" | cut -c1-400; } >> '"$1"
echo ALLDONE >> "$1"
