"""The last climb of 7-3 as it ASKS (ONE-ROAD.md): who else comes out beside the right one, for every order. python3 asks.py"""
from itertools import permutations as P
def others(o, k):
    """beside the right one (the k-th he sat down, k = 1..3 of 0..4) stands one other: its own column, two or more from the right one's, never the one he stands on. Somebody still to come if there is one, else somebody he has climbed"""
    ok = [j for j in range(5) if j not in (k, k - 1) and abs(o[j] - o[k]) >= 2]
    later = [j for j in ok if j > k]
    return later or ok
one = list(P(range(5))); two = [p + (4,) for p in P(range(4))]     # the second carving: its corner chair (column 4) is always the last
for n, A in (('first carving', one), ('second carving', two)):
    all_ = [(o, k, others(o, k)) for o in A for k in (1, 2, 3)]
    far = sum(abs(o[k] - o[k - 1]) == 4 or any(abs(o[j] - o[k - 1]) == 4 for j in w[:1]) for o, k, w in all_)
    print(f"{n}: {len(A)} orders, {len(all_)} questions, nobody to put beside the right one: {sum(not w for _, _, w in all_)}; somebody already climbed has to serve: {sum(bool(w) and w[0] < k for _, k, w in all_)}; a hop of four columns in it: {far}")
