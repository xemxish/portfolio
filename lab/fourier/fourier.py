"""Resample a closed drawing, compute its complex DFT, and export reconstruction."""
import argparse
import cmath
import csv
import math


def resample(points, count=128):
    if not points or count < 2:
        raise ValueError('Need points and at least two samples')
    p = list(points) + [points[0]]
    cumulative = [0.0]
    for a,b in zip(p,p[1:]):
        cumulative.append(cumulative[-1]+abs(b-a))
    total = cumulative[-1]
    if total == 0:
        return [p[0]]*count
    result = []
    j = 1
    for i in range(count):
        target = i*total/count
        while j < len(cumulative)-1 and cumulative[j] < target:
            j += 1
        fraction = (target-cumulative[j-1])/(cumulative[j]-cumulative[j-1] or 1)
        result.append(p[j-1]+fraction*(p[j]-p[j-1]))
    return result


def dft(points):
    n = len(points)
    result = [(k if k <= n//2 else k-n, sum(x*cmath.exp(-2j*math.pi*k*i/n) for i,x in enumerate(points))/n) for k in range(n)]
    return sorted(result, key=lambda pair: -abs(pair[1]))


def reconstruct(terms, count=128):
    return [sum(v*cmath.exp(2j*math.pi*k*i/count) for k,v in terms) for i in range(count)]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', help='CSV with numeric x,y rows, no header')
    parser.add_argument('--output', default='reconstruction.csv')
    parser.add_argument('--terms', type=int, default=24)
    args = parser.parse_args()
    if args.input:
        with open(args.input, newline='') as file:
            points = [complex(float(x),float(y)) for x,y in csv.reader(file)]
    else:
        points = [complex(16*math.sin(t)**3,13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)) for t in (i*math.tau/200 for i in range(200))]
    samples = resample(points)
    terms = dft(samples)
    rebuilt = reconstruct(terms[:max(1,args.terms)])
    with open(args.output,'w',newline='') as file:
        csv.writer(file).writerows((p.real,p.imag) for p in rebuilt)
    print('Wrote',args.output)
