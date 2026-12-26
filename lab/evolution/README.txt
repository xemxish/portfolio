Python 3.9+ · standard library only
python3 evolution.py --seed 42 --size 140 --optimum .75 --mutation .15 --steps 100 --output evolution.csv

Produces a CSV of generation number, mean trait, standard deviation and range. This is a deliberately simplified selection model, not a biological prediction. Mutation is bounded and parent selection is weighted by distance to the environmental optimum.
