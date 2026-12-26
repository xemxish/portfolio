"""A toy selection/mutation model with repeatable random seeds."""
import argparse
import csv
import math
import random
import statistics


def generation(population, optimum, mutation, rand):
    weights = [math.exp(-(x-optimum)**2/.035)+.01 for x in population]
    parents = rand.choices(population, weights=weights, k=len(population))
    return [min(1,max(0,x+(rand.random()+rand.random()-1)*mutation)) for x in parents]


def simulate(seed=42, size=140, optimum=.75, mutation=.15, steps=100):
    rand = random.Random(seed)
    pop = [rand.random() for _ in range(size)]
    for i in range(steps+1):
        yield i,statistics.mean(pop),statistics.pstdev(pop), min(pop),max(pop)
        pop = generation(pop,optimum,mutation,rand)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--seed',type=int,default=42)
    p.add_argument('--size',type=int,default=140)
    p.add_argument('--optimum',type=float,default=.75)
    p.add_argument('--mutation',type=float,default=.15)
    p.add_argument('--steps',type=int,default=100)
    p.add_argument('--output',default='evolution.csv')
    a = p.parse_args()
    if a.size < 2 or a.steps < 0 or not 0 <= a.optimum <= 1 or a.mutation < 0:
        p.error('Invalid simulation parameters')
    with open(a.output,'w',newline='') as f:
        w=csv.writer(f);w.writerow(['generation','mean','stddev','minimum','maximum'])
        w.writerows(simulate(a.seed,a.size,a.optimum,a.mutation,a.steps))
    print('Wrote',a.output)
