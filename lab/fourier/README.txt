Python 3.9+ · standard library only
python3 fourier.py --terms 24 --output reconstruction.csv
python3 fourier.py --input drawing.csv --terms 64 --output reconstruction.csv

CSV input and output: one x,y coordinate pair per row, no header. Resamples the closed path to 128 points and keeps the largest complex Fourier coefficients. The browser demo shows the animated rotating vectors; the native script outputs the reconstructed coordinates.
