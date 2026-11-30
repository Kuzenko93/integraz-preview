#!/usr/bin/env bash
# Prepare real company media for the site (run from the site folder).
#   tools/process-media.sh photo  IN.jpg  images/NAME        -> NAME.jpg + NAME.webp (max 1600 px, graded lightly)
#   tools/process-media.sh video  IN.mp4  videos/NAME        -> NAME.mp4 (720p, H.264, CRF 28, no audio, faststart) + NAME.jpg poster
# Blur a licence plate first if needed: ffmpeg -i in.jpg -filter_complex "[0]crop=W:H:X:Y,boxblur=20[b];[0][b]overlay=X:Y" out.jpg
set -euo pipefail
kind=$1; in=$2; out=$3; mkdir -p "$(dirname "$out")"
case $kind in
  photo)
    ffmpeg -y -loglevel error -i "$in" -vf "scale='min(1600,iw)':-2,eq=contrast=1.04:saturation=0.92" -q:v 3 "$out.jpg"
    ffmpeg -y -loglevel error -i "$out.jpg" -c:v libwebp -quality 74 "$out.webp" ;;
  video)
    ffmpeg -y -loglevel error -i "$in" -an -vf "scale=-2:'min(720,ih)',fps=30,eq=contrast=1.04:saturation=0.92" -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart "$out.mp4"
    ffmpeg -y -loglevel error -ss 1 -i "$out.mp4" -frames:v 1 -q:v 4 "$out.jpg" ;;
esac
ls -la "$out".*
