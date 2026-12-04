"""Compare the literal hand-expanded Gram polynomials and check finite bounds."""
import ast
import itertools
import json
import math
import os
import re
import subprocess
import tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

OUT = Path(__file__).resolve().parent
ROOT = OUT.parent if (OUT.parent / 'cover36').exists() else OUT.parents[1] / 'repaired_release'

NON_K20 = {
    5: (2, (244, 79, 32, 12, 7, 4, 3, 1, 1)),
    6: (1, (322, 122, 33, 15, 6, 3, 1, 1)),
    7: (0, (150, 59, 26, 7, 4, 1, 1)),
    8: (0, (27, 8, 4, 1, 1)),
}


def polynomial(node):
    if isinstance(node, ast.Name):
        return {node.id: 1}
    if isinstance(node, ast.Constant) and type(node.value) is int:
        return {'': node.value}
    a, b = polynomial(node.left), polynomial(node.right)
    answer = Counter()
    if isinstance(node.op, ast.Mult):
        for x, m in a.items():
            for y, n in b.items():
                answer[''.join(sorted(x + y))] += m * n
    else:
        if not isinstance(node.op, (ast.Add, ast.Sub)):
            raise ValueError(node)
        answer.update(a)
        for y, n in b.items():
            answer[y] += n if isinstance(node.op, ast.Add) else -n
    return {k: v for k, v in answer.items() if v}


def determinant_check(expr, n):
    # Variables in the order used by the literal function declaration.
    matrix = ['axy', 'xbz', 'yzc'] if n == 3 else ['axyz', 'xbhj', 'yhck', 'zjkd']
    actual = polynomial(ast.parse('(' + re.sub(r'(\d)n\b', r'\1', expr) + ')', mode='eval').body)
    exact = Counter()
    for p in itertools.permutations(range(n)):
        inversions = sum(p[i] > p[j] for i in range(n) for j in range(i + 1, n))
        exact[''.join(sorted(matrix[i][p[i]] for i in range(n)))] += (-1) ** inversions
    if actual != {k: v for k, v in exact.items() if v}:
        raise ValueError(expr)


def load_k20_inventories(proof):
    live_dir = ROOT / 'cover38/live'
    files = sorted(live_dir.glob('non-*/profiles.jsonl')) if live_dir.exists() else []
    if len(files) == 29:
        return [p.read_text(encoding='utf8').splitlines() for p in files]
    inv_js = proof / 'code/screen_cover_38_inventory.js'
    tasks = [(u, first + i, exp) for u, (first, counts) in NON_K20.items() for i, exp in enumerate(counts)]

    def run_one(item):
        u, eta, exp = item
        cp = subprocess.run(['node', str(inv_js), str(u), str(eta)], capture_output=True, text=True, check=True)
        lines = cp.stdout.splitlines()
        head = json.loads(lines[0])
        assert head['retained'] == len(lines) - 1 == exp
        return lines

    workers = min(8, os.cpu_count() or 4)
    with ThreadPoolExecutor(max_workers=workers) as pool:
        return list(pool.map(run_one, tasks))


def main():
    result = {'gram_expansions': [], 'retained_graphs': {}}
    for v in [36, 38]:
        proof = ROOT / f'cover{v}' / f'cover{v}-proof'
        for src in sorted((proof / 'code').glob('*.js')):
            s = src.read_text(encoding='utf8')
            for m in re.finditer(
                r'(?:function det([34])\([^)]*\)\{\s*(?://[^\n]*\s*)?return |const det([34])=\([^)]*\)=>)([^;]*);',
                s,
            ):
                n = int(m[1] or m[2])
                determinant_check(m[3], n)
                result['gram_expansions'].append([v, src.name, s[: m.start()].count('\n') + 1, n])
        if v == 36:
            live_inv = proof / 'live/inventories'
            inv_dir = live_inv if live_inv.exists() else proof / 'inventories'
            groups = [p.read_text(encoding='utf8').splitlines() for p in sorted(inv_dir.glob('nonsat-[0-9]*.jsonl'))]
        else:
            groups = load_k20_inventories(proof)
        fs = []
        widths = []
        for lines in groups:
            head, *rows = map(json.loads, lines)
            assert head['retained'] == len(rows)
            for row in rows:
                eta = row['eta']
                mats = row['shape'] + [row['m']]
                deficit = sum(3 - sum(r) for m in mats for r in m)
                f = v // 2 + 13 - 2 * eta - deficit
                assert f == row['f'] and f > 0
                fs.append(f)
                widths.append(row['twins'] + sum(len(m) for m in mats))
        result['retained_graphs'][v] = dict(
            groups=len(groups),
            graphs=len(fs),
            min_regular=min(fs),
            max_row_bits=max(widths),
        )
    sqrt = json.loads(
        subprocess.check_output(
            ['node', '-e', 'console.log(JSON.stringify(Array.from({length:129},(_,b)=>Math.floor(Math.sqrt(b/2)))))'],
            cwd=OUT,
        )
    )
    assert sqrt == [math.isqrt(i // 2) for i in range(129)]
    result['sqrt_budgets'] = [0, 128]
    # Real direct CLI illustrating why outer inventory and expected-range checks matter.
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        file = Path(tmp) / 'empty.json'
        file.write_text(json.dumps(dict(s=1, p=4, q=7, profiles=0, survivors=0, examples=[])), encoding='utf8')
        script = ROOT / 'cover36/cover36-proof/code/trace36-all.js'
        cp = subprocess.run(
            ['node', str(script), '1', '4', '7', '0', 'all', str(file)],
            cwd=tmp,
            capture_output=True,
            text=True,
            check=True,
        )
        z = json.loads(cp.stdout)
        assert z['done'] == z['excluded'] == 0
        result['empty_inventory_cli'] = z
    (OUT / 'pruning_check_results.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf8')
    print(result)


if __name__ == '__main__':
    main()
