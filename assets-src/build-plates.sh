#!/usr/bin/env bash
# Turns the PNG masters in assets-src/plates into the AVIF files the landing page serves.
set -euo pipefail
cd "$(dirname "$0")/plates"
out=../../apps/landing/src/assets/plates
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
mkdir -p "$out"
# Transparent atlas, each quadrant has its own depth and anchor.
layer() {
  magick furniture.png -crop "$2" +repage -resize "$3" "$tmp/$1.png"
  avifenc -q 66 --qalpha 80 -s 6 "$tmp/$1.png" "$out/$1.avif" >/dev/null
}
layer desk 627x627+0+0 627
layer fridge 627x627+627+0 448
layer mattress 627x627+0+627 627
# Always out of focus, so the blur is baked in and the file stays small at full size.
magick furniture.png -crop 627x627+627+627 +repage -resize 960x960 -channel RGBA -blur 0x9 "$tmp/chair.png"
avifenc -q 45 --qalpha 45 -s 6 "$tmp/chair.png" "$out/chair.avif" >/dev/null
# Decides when the hero paints, so it gets the tightest budget.
magick wall.png -resize 1400x "$tmp/wall.png"
avifenc -q 50 -s 4 "$tmp/wall.png" "$out/wall.avif" >/dev/null
avifenc -q 55 -s 6 skyline.png "$out/skyline.avif" >/dev/null
magick bottle.png -resize 240x360 "$tmp/bottle.png"
avifenc -q 62 --qalpha 78 -s 6 "$tmp/bottle.png" "$out/bottle.avif" >/dev/null
magick topics.png -resize 720x480 "$tmp/topics.png"
avifenc -q 65 --qalpha 75 -s 6 "$tmp/topics.png" "$out/topics.avif" >/dev/null
magick mascot.png -resize 480x480 "$tmp/mascot.png"
avifenc -q 55 --qalpha 68 -s 6 "$tmp/mascot.png" "$out/mascot.avif" >/dev/null
wc -c "$out"/{desk,fridge,mattress,chair,wall,skyline,bottle,topics,mascot}.avif "$out"/../skin/*
# The philosophy story: the same six rooms before and after they are connected.
for name in rooms-alone rooms-together; do
  magick "$name.png" -resize 1152x768 "$tmp/$name.png"
  avifenc -q 50 -s 5 "$tmp/$name.png" "$out/$name.avif" >/dev/null
done
wc -c "$out"/rooms-*.avif
# The learn app's menu cat: one file per pose, with loose specks removed and a white sticker edge baked in.
cats=../../apps/learn/src/assets
mkdir -p "$cats"
sticker() {
  magick mascot.png -crop "$2" +repage -bordercolor none -border 16 "$tmp/pose.png"
  magick "$tmp/pose.png" -alpha extract -threshold 55% -define connected-components:area-threshold=420 \
    -define connected-components:mean-color=true -connected-components 8 -threshold 50% "$tmp/mask.png"
  magick "$tmp/mask.png" -morphology Dilate Disk:10 -blur 0x1 "$tmp/edge.png"
  magick "$tmp/mask.png" -blur 0x0.7 "$tmp/soft.png"
  magick "$tmp/pose.png" -alpha off "$tmp/soft.png" -compose CopyOpacity -composite "$tmp/cut.png"
  magick -size 659x659 xc:white "$tmp/edge.png" -compose CopyOpacity -composite \
    "$tmp/cut.png" -compose Over -composite -resize 520x520 "$tmp/$1.png"
  avifenc -q 60 --qalpha 80 -s 5 "$tmp/$1.png" "$cats/kucing-$1.avif" >/dev/null
}
sticker fokus 627x627+0+0
sticker tanya 627x627+627+0
sticker sapa 627x627+0+627
sticker keren 627x627+627+627
wc -c "$cats"/kucing-*.avif
# Worn ink for the learn app's lit side: big blots eaten away by fine specks. Only its alpha is used, as a mask.
magick -seed 11 -size 90x90 xc:gray +noise Random -colorspace gray -virtual-pixel tile -blur 0x5 -normalize -resize 720x720 "$tmp/blot.png"
magick -seed 23 -size 360x360 xc:gray +noise Random -colorspace gray -virtual-pixel tile -blur 0x1.1 -normalize -resize 720x720 "$tmp/speck.png"
magick "$tmp/blot.png" "$tmp/speck.png" -evaluate-sequence mean -normalize -threshold 57% -blur 0x0.6 "$tmp/ink.png"
magick -size 720x720 xc:black "$tmp/ink.png" -alpha off -compose CopyOpacity -composite -define webp:lossless=false -quality 40 -define webp:alpha-quality=30 "$cats/tinta.webp"
wc -c "$cats/tinta.webp"
