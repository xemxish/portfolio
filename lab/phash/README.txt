Python 3.9+ · standard library only
python3 phash.py image-a.ppm image-b.ppm

Native input: binary P6 PPM, maxval 255, up to 4096 × 4096. The web demo accepts locally decodable photos instead. The native script uses nearest-neighbour sampling; the browser uses canvas interpolation, so exact bits may differ. The 63-bit DCT hash compares low-frequency appearance. Hamming distance is not a probability and cannot prove that images are duplicates.
