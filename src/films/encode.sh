# Run in the folder that holds the frames (fr_NAME). Use: bash encode.sh NAME QUALITY POSTER_FRAME, for example: bash encode.sh disc 29 0050
O=../../docs/assets/video; mkdir -p $O; n=$1; c=$2; p=$3
X="-c:v libx264 -preset slow -pix_fmt yuv420p -movflags +faststart -an -g 50 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
ffmpeg -v error -y -framerate 25 -i fr_$n/%04d.png -vf "scale=out_color_matrix=bt709:out_range=tv" -crf $c -profile:v high $X $O/$n.mp4
ffmpeg -v error -y -framerate 25 -i fr_$n/%04d.png -vf "scale=960:456:flags=lanczos:out_color_matrix=bt709:out_range=tv" -crf $((c+1)) -profile:v main $X $O/$n-s.mp4
python3 -c "
import cv2;cv2.imwrite('$O/$n.webp',cv2.imread('fr_$n/$p.png'),[cv2.IMWRITE_WEBP_QUALITY,76])"; ls -la $O | grep $n
