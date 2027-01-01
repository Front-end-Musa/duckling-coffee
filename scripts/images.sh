#!/usr/bin/env bash
set -eu
mkdir -p public/responsive
for file in public/{cafe-interior,story0,story1,item0,item1,item2,item3}.webp; do
  name=$(basename "$file" .webp)
  width=$(magick identify -format '%w' "$file")
  for size in 320 480 768 "$width"; do
    if ((size > width || (size == 480 && width < 800))); then continue; fi
    target=public/responsive/$name-$size
    magick "$file" -resize "${size}x" -strip -quality 55 -define heic:speed=7 "$target.avif"
    if ((size < width)); then
      magick "$file" -resize "${size}x" -strip -quality 80 "$target.webp"
    fi
  done
done
