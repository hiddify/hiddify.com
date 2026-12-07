#!/bin/sh
# Prepare the intro ribbon clip from assets-src/1.mp4:
#  - 5.6 s window of the 8 s loop where the ribbon stays inside the frame
#  - cover close icon / top pill / bottom text with the background grey
#  - key the grey background out, feather the frame edges, put it on pure white
#  - keep the original 8:3 canvas (no crop, no distortion)
#  - motion-interpolate the 30 fps source to 60 fps (FPS=30 keeps the source rate)
set -e
cd "$(dirname "$0")"
SRC=assets-src/1.mp4; SS=${SS:-1.9}; T=${T:-5.6}; FPS=${FPS:-60}
MI=""; [ "$FPS" != 30 ] && MI="minterpolate=fps=$FPS:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,"
F="${MI}drawbox=x=0:y=0:w=iw:h=36:color=0xBCBCBC:t=fill,drawbox=x=0:y=464:w=iw:h=16:color=0xBCBCBC:t=fill,drawbox=x=36:y=76:w=104:h=100:color=0xBCBCBC:t=fill,colorkey=0xBCBCBC:${SIM:-0.045}:${BL:-0.09},format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*clip((X-8)/70,0,1)*clip((W-8-X)/70,0,1)*clip((Y-36)/34,0,1)*clip((464-Y)/34,0,1)'"
for S in 1280 640; do
  H=$((S*3/8))
  FC="[0:v]$F[k];color=white:s=1280x480:r=$FPS[w];[w][k]overlay=shortest=1,scale=$S:$H:flags=lanczos,format=yuv420p[o]"
  ffmpeg -v error -y -ss $SS -t $T -i $SRC -filter_complex "$FC" -map "[o]" -an -c:v libx264 -preset slow -crf ${CRF:-24} -movflags +faststart -color_range tv build/media/ribbon-$S.mp4
  ffmpeg -v error -y -ss $SS -t $T -i $SRC -filter_complex "$FC" -map "[o]" -an -c:v libvpx-vp9 -b:v 0 -crf ${VCRF:-36} -row-mt 1 build/media/ribbon-$S.webm
done
ffmpeg -v error -y -ss 1.6 -i build/media/ribbon-1280.mp4 -frames:v 1 -q:v 80 build/media/ribbon-poster.webp
# the frame the particles of the intro are laid on (intro.js KEY_T must match)
ffmpeg -v error -y -ss ${KEY_T:-2.3} -i build/media/ribbon-1280.mp4 -frames:v 1 -vf scale=384:144:flags=area -q:v 82 build/media/ribbon-key.webp
ls -la build/media
