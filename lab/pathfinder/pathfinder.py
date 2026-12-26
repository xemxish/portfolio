"""BFS, Dijkstra and A* on a four-neighbour weighted grid: 0 = wall, 1+ = cost."""
import argparse
import heapq
import itertools
from pathlib import Path


def search(grid, start, goal, algorithm='astar'):
    h, w = len(grid), len(grid[0])
    if algorithm not in ('astar', 'dijkstra', 'bfs'):
        raise ValueError('Unknown algorithm')
    if not grid[start[1]][start[0]] or not grid[goal[1]][goal[0]]:
        return [], [], None
    serial = itertools.count()
    distance = {start: 0}
    previous = {}
    seen = set()
    visited = []
    mincost = min(v for row in grid for v in row if v)
    def heuristic(p):
        return mincost*(abs(p[0]-goal[0])+abs(p[1]-goal[1])) if algorithm == 'astar' else 0
    queue = [(heuristic(start), next(serial), start)]
    while queue:
        _, _, point = heapq.heappop(queue)
        if point in seen:
            continue
        seen.add(point)
        visited.append(point)
        if point == goal:
            path = [goal]
            while path[-1] != start:
                path.append(previous[path[-1]])
            path.reverse()
            return path, visited, sum(grid[y][x] for x, y in path[1:])
        x, y = point
        for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
            nx, ny = x+dx, y+dy
            if not (0 <= nx < w and 0 <= ny < h and grid[ny][nx]):
                continue
            q = (nx, ny)
            d = distance[point] + (1 if algorithm == 'bfs' else grid[ny][nx])
            if d < distance.get(q, float('inf')):
                distance[q] = d
                previous[q] = point
                heapq.heappush(queue, (d+heuristic(q), next(serial), q))
    return [], visited, None


def parse(lines):
    rows = [line.strip() for line in lines.splitlines() if line.strip()]
    if not rows or any(len(row) != len(rows[0]) for row in rows):
        raise ValueError('Grid must be rectangular')
    locations = {c: [(x,y) for y,row in enumerate(rows) for x,v in enumerate(row) if v == c] for c in 'SG'}
    if any(len(v) != 1 for v in locations.values()):
        raise ValueError('Provide one S and one G')
    grid = [[0 if c == '#' else int(c) if c in '123456789' else 1 for c in row] for row in rows]
    return rows, grid, locations['S'][0], locations['G'][0]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('grid', nargs='?', help='Text file with S, G, # and costs 1–9')
    parser.add_argument('--algorithm', choices=['astar','dijkstra','bfs'], default='astar')
    args = parser.parse_args()
    rows, grid, start, goal = parse(Path(args.grid).read_text() if args.grid else 'S999G\n11111\n')
    path, visited, cost = search(grid,start,goal,args.algorithm)
    print('Visited',len(visited),'Weighted cost',cost)
    for y,row in enumerate(rows):
        print(''.join('*' if (x,y) in path and c not in 'SG' else c for x,c in enumerate(row)))
