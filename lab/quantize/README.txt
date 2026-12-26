Python 3.9+ · standard library only
python3 quantize.py input.ppm result.ppm --colors 8

Native input/output: binary P6 PPM, maxval 255, recommended at most 1024 × 1024. The browser demo reads local photos and exports PNG at a 256 × 256 working resolution. Native median cut splits a histogram by weighted median; the browser splits pixel samples. Palette values may differ slightly. No network access or destructive editing.
