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
from collections import Counter


def median_cut(pixels,k):
    """Split boxes by widest RGB channel, weighted by pixel frequency."""
    histogram=Counter(zip(pixels[::3],pixels[1::3],pixels[2::3]))
    boxes=[list(histogram.items())]
    def axis(box):
        ranges=[max(c[i] for c,_ in box)-min(c[i] for c,_ in box) for i in range(3)]
        return max(ranges),ranges.index(max(ranges))
    while len(boxes)<k:
        candidates=[(axis(b)[0],i) for i,b in enumerate(boxes) if len(b)>1]
        if not candidates: break
        _,i=max(candidates)
        b=boxes.pop(i)
        dim=axis(b)[1];b.sort(key=lambda item:item[0][dim])
        half=sum(n for _,n in b)/2;total=0;cut=1
        for j,(_,n) in enumerate(b[:-1]):
            total+=n;cut=j+1
            if total>=half: break
        boxes.extend([b[:cut],b[cut:]])
    palette=[tuple(round(sum(c[i]*n for c,n in b)/sum(n for _,n in b)) for i in range(3)) for b in boxes]
    nearest={c:min(palette,key=lambda p:sum((x-y)**2 for x,y in zip(c,p))) for c in histogram}
    output=bytes(channel for c in zip(pixels[::3],pixels[1::3],pixels[2::3]) for channel in nearest[c])
    return palette,output


if __name__=='__main__':
    p=argparse.ArgumentParser(description='Reduce a P6 PPM image to a median-cut palette.')
    p.add_argument('input');p.add_argument('output');p.add_argument('--colors',type=int,default=8)
    a=p.parse_args()
    if not 2<=a.colors<=64:p.error('Choose 2–64 colours')
    w,h,pixels=read_ppm(a.input)
    palette,data=median_cut(pixels,a.colors)
    Path(a.output).write_bytes(f'P6\n{w} {h}\n255\n'.encode()+data)
    print('Palette:',palette)
