#!/bin/sh
# contact sheet of shots/<name>-<vp>-*.png -> shots/<name>-<vp>-sheet.jpg   usage: core-sheet.sh core d [tile] [width]
cd "$(dirname "$0")/../shots"
montage $(ls $1-$2-[0-9]*.png | sort -t- -k3 -n) -tile ${3:-4x} -geometry ${4:-720}x+4+4 -background '#222' $1-$2-sheet.jpg
