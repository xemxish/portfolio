"""Sudoku backtracking with minimum remaining values and unique-puzzle generation."""
import argparse
import random

PEERS = [tuple(q for q in range(81) if q != p and
              (p//9 == q//9 or p%9 == q%9 or p//27 == q//27 and p%9//3 == q%9//3))
         for p in range(81)]


def solve(board, limit=1):
    b = list(board)
    if len(b) != 81 or any(x not in range(10) for x in b):
        raise ValueError('Expected 81 digits 0–9')
    if any(x and any(b[q] == x for q in PEERS[p]) for p,x in enumerate(b)):
        return []
    solutions = []
    def visit():
        if len(solutions) >= limit:
            return
        best, options = None, None
        for p,x in enumerate(b):
            if x:
                continue
            available = set(range(1,10)) - {b[q] for q in PEERS[p]}
            if not available:
                return
            if options is None or len(available) < len(options):
                best,options = p,available
                if len(options) == 1:
                    break
        if best is None:
            solutions.append(b[:])
            return
        for d in sorted(options):
            b[best] = d
            visit()
            b[best] = 0
            if len(solutions) >= limit:
                return
    visit()
    return solutions


def generate(seed=42, holes=42):
    rand = random.Random(seed)
    perm = rand.sample(range(1,10),9)
    def groups():
        return [group*3+i for group in rand.sample(range(3),3) for i in rand.sample(range(3),3)]
    rows,cols = groups(),groups()
    board = [perm[(r*3+r//3+c)%9] for r in rows for c in cols]
    for p in rand.sample(range(81),81):
        if board.count(0) >= holes:
            break
        old,board[p] = board[p],0
        if len(solve(board,2)) != 1:
            board[p] = old
    return board


def show(b):
    for r in range(9):
        print(' '.join(str(v or '.') for v in b[r*9:r*9+9]))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--puzzle', help='81 digits or dots, whitespace ignored')
    parser.add_argument('--seed', type=int, default=42)
    parser.add_argument('--holes', type=int, default=42)
    args = parser.parse_args()
    board = [int(c.replace('.','0')) for c in args.puzzle if not c.isspace()] if args.puzzle else generate(args.seed,args.holes)
    show(board)
    result = solve(board)
    print('\nSolution:')
    if result:
        show(result[0])
    else:
        print('No solution')
