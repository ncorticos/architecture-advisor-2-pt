#!/usr/bin/env python3
"""python3 drift.py <pt.html> <pl.html> [-v]: the code the two applications share, compared top-level declaration by
declaration (function, const, let). Same: identical text. Differ: same name, other text — a fix made on one side and
not the other, or a language difference that belongs in the data. Only-PT / only-PL: what each has of its own."""
import re, sys, difflib
def decls(path):
    s = open(path, encoding='utf-8').read()
    m = re.search(r'<script>([\s\S]*)</script>', s); src = m.group(1) if m else s
    L = src.split('\n'); out = {}; cur = None; buf = []
    rx = re.compile(r'^(?:async\s+)?(?:function\*?\s+([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*))')
    for l in L:
        mm = rx.match(l)
        if mm:
            if cur: out.setdefault(cur, []).append('\n'.join(buf))
            cur = mm.group(1) or mm.group(2); buf = [l]
        elif cur: buf.append(l)
    if cur: out.setdefault(cur, []).append('\n'.join(buf))
    return {k: '\n'.join(v) for k, v in out.items()}
A, B = decls(sys.argv[1]), decls(sys.argv[2]); v = '-v' in sys.argv
same = [k for k in A if k in B and A[k] == B[k]]; diff = [k for k in A if k in B and A[k] != B[k]]
la = lambda D, ks: sum(D[k].count('\n') + 1 for k in ks)
print(f'shared names {len(same) + len(diff)}: identical {len(same)} ({la(A, same)} lines), differ {len(diff)} ({la(A, diff)} PT lines)')
print(f'only PT {len([k for k in A if k not in B])} ({la(A, [k for k in A if k not in B])} lines), only PL {len([k for k in B if k not in A])} ({la(B, [k for k in B if k not in A])} lines)')
rows = []
for k in diff:
    sm = difflib.SequenceMatcher(None, A[k].split('\n'), B[k].split('\n'), autojunk=False)
    ch = sum(max(i2 - i1, j2 - j1) for t, i1, i2, j1, j2 in sm.get_opcodes() if t != 'equal'); rows.append((ch, k))
rows.sort(reverse=True)
small = [k for c, k in rows if c <= 2]
print(f'differ by 1–2 lines: {len(small)} (the likeliest to be one fix carried to one side only)')
for c, k in rows[:40 if v else 15]: print(f'  {c:5d} lines  {k}')
