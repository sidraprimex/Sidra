#!/usr/bin/env bash
set -euo pipefail
# Editorial film from Sidra's existing repository artwork. No external media.
out="public/media/sidra/opening"
src="public/media/sidra/homepage"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
font="/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
small="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
test -f "$font"
render() {
  local w=$1 h=$2 name=$3 iw ih ix iy tx ty title_size sub_size
  if (( w > h )); then
    iw=600; ih=624; ix=630; iy=48; tx=80; ty=250; title_size=55; sub_size=24
  else
    iw=640; ih=740; ix=40; iy=60; tx=50; ty=890; title_size=55; sub_size=25
  fi
  local n=0
  for item in "322664.jpg|Resin art|An extraordinary world" "322668.jpg|Handmade|Crafted with intention" "322760.jpg|Timeless details|Made to be treasured"; do
    IFS='|' read -r file title sub <<< "$item"
    ffmpeg -nostdin -hide_banner -loglevel error -y -threads 2 -filter_complex_threads 2 -i "$src/$file" -f lavfi -i "color=c=0xf8f4f0:s=${w}x${h}:r=25" \
      -filter_complex "[0:v]scale=${iw}:${ih}:force_original_aspect_ratio=increase,crop=${iw}:${ih},setsar=1,zoompan=z='1+0.00065*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=75:s=${iw}x${ih}:fps=25[art];[1:v][art]overlay=${ix}:${iy}:shortest=1,drawbox=x=${tx}:y=$((ty-28)):w=70:h=2:color=0xd9a7b0:t=fill,drawtext=fontfile=${font}:text='${title}':fontsize=${title_size}:fontcolor=0x3b1e35:x=${tx}:y=${ty},drawtext=fontfile=${small}:text='${sub}':fontsize=${sub_size}:fontcolor=0x1c1c1c:x=${tx}:y=$((ty+85)),fade=t=in:d=0.22:color=0xf8f4f0,fade=t=out:st=2.28:d=0.22:color=0xf8f4f0,format=yuv420p[v]" -map '[v]' -t 2.5 -an -c:v libx264 -preset fast -crf 22 -r 25 "$tmp/$name-$n.mp4"
    n=$((n+1))
  done
  ffmpeg -nostdin -hide_banner -loglevel error -y -f lavfi -i "color=c=0xf8f4f0:s=${w}x${h}:r=25" -vf "drawtext=fontfile=${font}:text='SIDRA JEWELS':fontcolor=0x3b1e35:fontsize=$((w>h?82:61)):x=(w-tw)/2:y=(h-th)/2-45,drawbox=x=(iw-90)/2:y=ih/2+28:w=90:h=2:color=0xd9a7b0:t=fill,drawtext=fontfile=${small}:text='RESIN ART  /  HANDMADE CREATIONS':fontcolor=0x1c1c1c:fontsize=$((w>h?22:21)):x=(w-tw)/2:y=h/2+60,fade=t=in:d=0.3:color=0xf8f4f0,format=yuv420p" -t 2.5 -an -c:v libx264 -preset fast -crf 22 -r 25 "$tmp/$name-3.mp4"
  for i in 0 1 2 3; do printf "file '%s/%s-%s.mp4'\n" "$tmp" "$name" "$i"; done > "$tmp/$name.txt"
  # Four 2.5 second sections are encoded as 63 frames each at 25fps. Trim the
  # concatenated result to precisely ten seconds and re-encode timestamps.
  ffmpeg -nostdin -hide_banner -loglevel error -y -f concat -safe 0 -i "$tmp/$name.txt" -t 10 -r 25 -c:v libx264 -preset fast -crf 22 -pix_fmt yuv420p -movflags +faststart -an "$out/$name.mp4"
  ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$out/$name.mp4"
}
render 1280 720 sidra-quiet-luxury
render 720 1280 sidra-quiet-luxury-mobile
