#!/bin/sh
# Bake the ending's background ribbon: the 8 s loop of assets-src/1.mp4, keyed off its grey background onto the
# night colour, saturated, blurred and slowed 2x (motion-interpolated to 30 fps), at 320x120. The page then only
# scales a tiny video up: no CSS filter, no blend mode, no backdrop blur at run time.
set -e
cd "$(dirname "$0")/../.."
SRC=assets-src/1.mp4
F="drawbox=x=0:y=0:w=iw:h=36:color=0xBCBCBC:t=fill,drawbox=x=0:y=464:w=iw:h=16:color=0xBCBCBC:t=fill,drawbox=x=36:y=76:w=104:h=100:color=0xBCBCBC:t=fill,colorkey=0xBCBCBC:0.05:0.10,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*clip((X-8)/90,0,1)*clip((W-8-X)/90,0,1)*clip((Y-36)/50,0,1)*clip((464-Y)/50,0,1)'"
FC="[0:v]$F[k];color=0x03040a:s=1280x480:r=30[w];[w][k]overlay=shortest=1,scale=640:240:flags=bicubic,eq=saturation=1.9:brightness=0.02:contrast=1.1,gblur=sigma=9,scale=320:120:flags=bicubic,setpts=2*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,format=yuv420p[o]"
ffmpeg -v error -y -ss 0 -t 8 -i $SRC -filter_complex "$FC" -map "[o]" -an -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 src/media/eco-ribbon.webm
ffmpeg -v error -y -ss 0 -t 8 -i $SRC -filter_complex "$FC" -map "[o]" -an -c:v libx264 -preset slow -crf 24 -movflags +faststart src/media/eco-ribbon.mp4
ffmpeg -v error -y -ss 5 -i src/media/eco-ribbon.mp4 -frames:v 1 -q:v 70 src/media/eco-ribbon.webp
ls -la src/media/eco-ribbon.*
