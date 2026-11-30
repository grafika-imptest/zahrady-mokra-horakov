#!/bin/sh
# Rozřeže dlouhý screenshot na díly: tools/zmh/slice.sh snaps/x.png [výška dílu]
FF=node_modules/ffmpeg-static/ffmpeg.exe; f="$1"; hh="${2:-1800}"
H=$($FF -i "$f" 2>&1 | grep -o "[0-9]\+x[0-9]\+" | head -1 | cut -dx -f2)
i=0; y=0; while [ $y -lt $H ]; do h=$hh; [ $((y+h)) -gt $H ] && h=$((H-y)); $FF -v error -y -i "$f" -vf "crop=iw:$h:0:$y,scale=${3:-1000}:-2" "${f%.png}-part$i.jpg"; i=$((i+1)); y=$((y+hh)); done; echo "$i dílů"
