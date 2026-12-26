Python 3.9+ · standard library only
python3 huffman.py test
python3 huffman.py encode original.txt compressed.huf
python3 huffman.py decode compressed.huf restored.txt

Uses UTF-8 bytes when given a text file, but supports arbitrary binary input. Format: original size (4 bytes), alphabet count (2 bytes), repeated symbol and frequency (1 + 4 bytes), then padded bits. For short messages the header can outweigh the savings. Not a general-purpose archive format or integrity-protected codec.
