Python 3.9+ · standard library only
python3 pathfinder.py --algorithm astar
python3 pathfinder.py grid.txt --algorithm dijkstra
python3 pathfinder.py grid.txt --algorithm bfs

grid.txt syntax: rectangular consecutive lines; S start, G goal, # wall, . normal, digits 1–9 weighted terrain. A* and Dijkstra optimize traversal cost; BFS minimizes number of moves. The CLI prints the resulting path.
