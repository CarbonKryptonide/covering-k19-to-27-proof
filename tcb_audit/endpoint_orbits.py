"""Compare the entire producer endpoint partition with a literal incidence canonical form."""
import itertools
import json
import subprocess
import tempfile
from functools import lru_cache
from pathlib import Path

OUT = Path(__file__).resolve().parent
RELEASE = OUT.parent if (OUT.parent / 'cover36').exists() else OUT.parents[1] / 'repaired_release'


@lru_cache(maxsize=512)
def orientations(endpoints):
    n = len(endpoints) // 2
    best = None
    orders = []
    for p in itertools.permutations(range(n)):
        def support(i):
            return tuple((endpoints[i] >> (2 * j)) & 3 for j in p)

        order = tuple(i for j in p for i in sorted([2 * j, 2 * j + 1], key=support))
        key = tuple(support(i) for i in order)
        if best is None or key < best:
            best = key
            orders = []
        if key == best:
            orders.append(order)
    return best, orders


def compare(v, n):
    name = {
        (36, 3): 'three-pairs-cached',
        (38, 3): 'screen_cover_38_three_endpoint_cached',
        (36, 4): 'four-pairs-low-endpoints-2',
        (38, 4): 'screen_cover_38_four_3',
    }[v, n]
    source = (RELEASE / f'cover{v}' / f'cover{v}-proof/code' / (name + '.js')).read_text(encoding='utf8')
    if n == 3:
        tag = 'if(configs.has(key))return;'
        assert source.count(tag) == 1
        source = source.replace(tag, 'emit(key,E,L);' + tag)
        source = source.split('const fs=require("node:fs")')[0] + '\ninventory.run(()=>{});'
    else:
        tag = 'if(canonical.has(k))return;'
        assert source.count(tag) == 1
        source = source.replace(tag, 'emit(k,z.E,z.L);return;' + tag)
        if v == 38:
            source = source.split('const mode=process.argv[2];')[0] + '\ngenerate();'
        else:
            source = source.split('console.log({solved,report,bad});')[0]
    pre = 'function emit(k,e,l){process.stdout.write(JSON.stringify([k,e,l])+"\\n");}\nconsole.log=()=>{};\n'
    a, b = {}, {}
    count = 0
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        script = Path(tmp) / 'audit.cjs'
        script.write_text(pre + source, encoding='utf8')
        with subprocess.Popen(['node', str(script)], cwd=tmp, stdout=subprocess.PIPE, text=True) as proc:
            for line in proc.stdout:
                js, ends, L = json.loads(line)
                E, orders = orientations(tuple(ends))
                cols = [tuple((h >> j) & 1 for h in L) for j in range(13 - 2 * n)]
                sig = min(tuple(sorted(tuple(c[i] for i in order) for c in cols)) for order in orders)
                literal = (E, sig)
                if a.setdefault(js, literal) != literal or b.setdefault(literal, js) != js:
                    raise ValueError((v, n, js, ends, L))
                count += 1
            if proc.wait():
                raise RuntimeError(name)
    expected = (23832, 4201) if n == 3 else (180378, 7582)
    if (count, len(a)) != expected:
        raise ValueError((count, len(a), expected))
    return dict(v=v, pairs=n, native=count, orbits=len(a), partition_disagreements=0)


if __name__ == '__main__':
    results = []
    for v in (36, 38):
        for n in (3, 4):
            result = compare(v, n)
            results.append(result)
            print(result, flush=True)
    (OUT / 'endpoint_orbit_results.json').write_text(json.dumps(results, indent=2) + '\n', encoding='utf8')
