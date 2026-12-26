from pathlib import Path

def read_ppm(path):
    """Read binary P6 PPM (max value 255), allowing comments in the header."""
    data=Path(path).read_bytes()
    p=0
    def token():
        nonlocal p
        while p<len(data):
            if data[p] in b' \t\r\n': p+=1
            elif data[p]==35:
                while p<len(data) and data[p]!=10: p+=1
            else: break
        start=p
        while p<len(data) and data[p] not in b' \t\r\n#': p+=1
        return data[start:p]
    if token()!=b'P6': raise ValueError('Use a binary P6 PPM image')
    w,h,maxval=int(token()),int(token()),int(token())
    if not (0<w<=4096 and 0<h<=4096 and maxval==255 and p<len(data) and data[p] in b' \t\r\n'):
        raise ValueError('Invalid PPM header (max 4096 × 4096, maxval 255)')
    p+=2 if data[p:p+2]==b'\r\n' else 1
    pixels=data[p:p+w*h*3]
    if len(pixels)!=w*h*3: raise ValueError('Truncated image')
    return w,h,pixels

import argparse
import math
import statistics


def phash(w,h,pixels):
    # Nearest-neighbour sampling, preserving the aspect ratio on a white square.
    n=32
    scale=min(n/w,n/h)
    rw,rh=w*scale,h*scale
    gray=[]
    for y in range(n):
        for x in range(n):
            sx=(x+.5-(n-rw)/2)/scale
            sy=(y+.5-(n-rh)/2)/scale
            if not 0<=sx<w or not 0<=sy<h:
                gray.append(255)
            else:
                p=(int(sy)*w+int(sx))*3
                r,g,b=pixels[p:p+3]
                gray.append(.299*r+.587*g+.114*b)
    vals=[]
    for v in range(8):
        for u in range(8):
            if u==v==0: continue
            value=sum(gray[y*n+x]*math.cos(math.pi*(x+.5)*u/n)*math.cos(math.pi*(y+.5)*v/n) for y in range(n) for x in range(n))
            vals.append(round(value*(1 if u else math.sqrt(.5))*(1 if v else math.sqrt(.5)),6))
    mid=statistics.median(vals)
    return tuple(int(v>mid) for v in vals)


if __name__=='__main__':
    p=argparse.ArgumentParser(description='Compare 63-bit DCT perceptual hashes of two P6 PPM images.')
    p.add_argument('a');p.add_argument('b');a=p.parse_args()
    x,y=phash(*read_ppm(a.a)),phash(*read_ppm(a.b))
    distance=sum(i!=j for i,j in zip(x,y))
    print('A',''.join(map(str,x)))
    print('B',''.join(map(str,y)))
    print(f'Hamming distance: {distance}/63 (not a probability)')
