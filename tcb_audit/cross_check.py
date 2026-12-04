"""Rebuild the index-accounting manifests and rerun the independent arithmetic checks."""
import itertools
import json
import math
import re
import runpy
import subprocess
import sys
from pathlib import Path
from tiny_farkas_verifier import integer_tree, load, partition, require, units, verify

OUT = Path(__file__).resolve().parent
RELEASE = OUT.parent if (OUT.parent / 'cover36').exists() else OUT.parents[1] / 'repaired_release'


def save(name, obj):
    (OUT / name).write_text(json.dumps(obj, indent=2) + '\n', encoding='utf8')


def rejected(check, *args):
    try:
        check(*args)
    except ValueError as error:
        return str(error)
    raise AssertionError('tampered input accepted')


def samples():
    results = []
    expected = set()
    for v in (36, 38):
        code = RELEASE / f'cover{v}' / f'cover{v}-proof/code'
        for source in code.glob('*.js'):
            if re.search(r'BigInt\((?:rhs|b)\[', source.read_text(encoding='utf8')):
                expected.add(f'{v}-{source.stem}')
    files = sorted((OUT / 'certificates').glob('*.json'))
    require({p.stem for p in files} == expected, 'incomplete checker coverage')
    for p in files:
        c = load(p)
        info = verify(c)
        A, b, y = c['A'], c['b'], c['y']
        i = next(i for i, v in enumerate(y) if v > 0)
        bad = y.copy()
        bad[i] = -1
        tamper = {
            'multiplier': rejected(verify, dict(c, y=bad)),
            'rhs': rejected(verify, dict(c, b=[0] * len(b))),
            'column': rejected(verify, dict(c, A=[r + [-1] for r in A])),
            'dimension': rejected(verify, dict(c, y=y[:-1])),
        }
        results.append(dict(
            file=p.relative_to(OUT).as_posix(),
            **info,
            max_abs_A=max(abs(z) for r in A for z in r),
            max_abs_b=max(map(abs, b)),
            max_y=max(y),
            tamper=tamper,
        ))
    return results


def accounting():
    domains = {
        'k19/endpoint3': 4201,
        'k19/raw45': 177726,
        'k19/raw44': 34382,
        'k20/sat3': 4201,
        'k20/sat4': 7582,
    }
    for p, q, a, b in [
        (4, 4, 3886, 4758),
        (4, 5, 44595, 38472),
        (4, 6, 3625, 2564),
        (4, 7, 12, 2),
        (5, 5, 33702, 25275),
        (5, 6, 507, 82),
    ]:
        for s, n in enumerate((a, b)):
            domains[f'k20/trace:{p}:{q}:{s}'] = n
    parts = {k: [] for k in domains}
    for v in [36, 38]:
        ledger = RELEASE / f'cover{v}' / 'replay_ledger.jsonl'
        for line in ledger.read_text(encoding='utf8').splitlines():
            z = json.loads(line)
            name = z['unit']
            if v == 36:
                branch = next(
                    (
                        k
                        for prefix, k in [
                            ('sat-endpoint3-', 'endpoint3'),
                            ('sat-prefix45-', 'raw45'),
                            ('sat-suffix45-', 'raw45'),
                            ('sat-full44-', 'raw44'),
                        ]
                        if name.startswith(prefix)
                    ),
                    None,
                )
                if branch is None:
                    continue
                key = 'k19/' + branch
                require(z['exit'] == 0 and z['status'] == 'passed', name)
                e = z['evidence']
                lo, hi = z['lo'], z['hi']
                if branch == 'endpoint3':
                    require([e['from'], e['to'], e['excluded'], e['open']] == [lo, hi, hi - lo, []], name)
                else:
                    require(e['n'] == domains[key] and e['seen'] == hi - lo and not e['survivors'], name)
                    require(not e.get('deferred') and not e.get('witness'), name)
                    if 'firstPassDeferred' in e:
                        require(len(e['firstPassDeferred']) == e['secondPassSeen'], name)
            else:
                key = 'k20/' + z.get('branch', '')
                if key not in domains or '/exact-' not in name:
                    continue
                require(z['exit'] == 0 and z['status'] == 'pass', name)
                e = z['data']
                lo, hi = e['from'], e['to']
                require(e['excluded'] == hi - lo, name)
            parts[key].append([lo, hi, name])
    for intervals in parts.values():
        intervals.sort()
    info = partition(domains, parts)
    save('partition_domains.json', domains)
    save('partition_manifest.json', parts)
    key = next(iter(parts))
    row = parts[key][0]
    bad = {}
    for label, replacement in [
        ('missing', parts[key][1:]),
        ('overlap', [row[:2] + ['extra']] + parts[key]),
        ('duplicate', parts[key] + [row]),
        ('overshoot', parts[key] + [[domains[key], domains[key] + 1, 'extra']]),
    ]:
        bad[label] = rejected(partition, domains, {**parts, key: replacement})
    bad['missing_domain'] = rejected(partition, domains, {k: v for k, v in parts.items() if k != key})
    return dict(**info, tamper=bad)


def signs():
    # Enumerate BOTH orientations of every endpoint row. Fix the all-positive
    # ordinary anchor by independent column swaps. A balancing support must
    # contain an ordinary negative in each of the five coordinates.
    full = 31
    patterns = [m for m in range(32)]
    bits = [sum(1 << (2 * j + ((v >> j) & 1)) for j in range(5)) for v in patterns]
    eligible = lambda j: [m for m in patterns if not m & (1 << j) and m.bit_count() == 2]
    matrices = configs = anchored = balanced = 0
    for rows in itertools.product(*(eligible(j) for j in range(5))):
        matrices += 1
        ends = [
            (3 << (2 * j))
            | sum(1 << (2 * k + (((m >> k) & 1) ^ flip)) for k in range(5) if k != j)
            for j, m in enumerate(rows)
            for flip in [0, 1]
        ]
        good_pair = [
            all((e & f).bit_count() >= 3 for k, f in enumerate(ends) if i // 2 != k // 2)
            for i, e in enumerate(ends)
        ]
        low_choices = [[2 * j + t for t in (0, 1) if good_pair[2 * j + t]] for j in range(5)]
        configs += 32
        if not all(low_choices):
            continue
        corners = [
            m
            for m in patterns
            if all(((m ^ row) & (full ^ (1 << i))).bit_count() == 2 for i, row in enumerate(rows))
        ]
        for selection in itertools.product(*low_choices):
            good = [
                v
                for v in corners
                if all(ends[i] & bits[v] & e for i in selection for j, e in enumerate(ends) if j != i)
            ]
            if full not in good:
                continue
            anchored += 1
            options = [v for v in good if v != full and all(bits[v] & bits[full] & ends[i] for i in selection)]
            # Any minimal witness of five coverage obligations uses at most five corners.
            possible = False
            for n in range(1, min(5, len(options)) + 1):
                for chosen in itertools.combinations(options, n):
                    if all(any(not (v >> j) & 1 for v in chosen) for j in range(5)) and all(
                        ends[i] & bits[v] & bits[w]
                        for i in selection
                        for v, w in itertools.combinations(chosen, 2)
                    ):
                        possible = True
                        break
                if possible:
                    break
            balanced += possible
    require((matrices, configs, anchored, balanced) == (7776, 248832, 6144, 0), 'sign search')
    return dict(matrices=matrices, endpoint_flags=configs, anchored=anchored, balanced=balanced)


def release_units():
    plan = []
    receipts = {}
    result = {}
    for v in [36, 38]:
        root = RELEASE / f'cover{v}'
        rows = list(map(json.loads, (root / 'replay_ledger.jsonl').read_text(encoding='utf8').splitlines()))
        if v == 36:
            tasks = load(root / 'replay_manifest.json')
            names = [t['id'] for t in tasks]
            last = {r['unit']: r for r in rows}
            require(set(last) == set(names), 'k19 plan mismatch')
            for t in tasks:
                r = last[t['id']]
                require(r['status'] == 'passed' and r['cmd'] == t['cmd'], 'k19 final receipt')
        else:
            jobs = runpy.run_path(str(root / 'run_full_k20.py'))['job_plan']()
            names = [job.key for job in jobs]
            rows = [r for r in rows if r.get('branch')]
            last = {r['unit']: r for r in rows}
            require(set(last) == set(names) and all(r['status'] == 'pass' for r in rows), 'k20 plan mismatch')
        plan.extend(f'{v}/{n}' for n in names)
        receipts.update({f'{v}/{k}': r['exit'] for k, r in last.items()})
        result[str(v)] = dict(
            planned=len(names),
            ledger_attempts=len(rows),
            earlier_failures=sum(r['exit'] != 0 for r in rows),
        )
    checked = units(plan, receipts)
    save('replay_plan.json', plan)
    save('replay_receipts.json', receipts)
    return dict(**checked, releases=result)


def marginal_regressions():
    root = RELEASE / 'cover36'
    probes = runpy.run_path(str(root / 'verify_cache_fixes.py'))
    # All interactive probe code executes from the audit output directory.
    probes['probe'].__globals__['SOURCE'] = OUT / 'code'
    results = []
    for c in probes['CASES']:
        probes['check_loads'](c)
        src = (root / 'cover36-proof/code' / c['file']).read_text(encoding='utf8')
        results.append(dict(raw=c['at'], **probes['probe'](src, c, True)))
    return results


def upper(v):
    code = RELEASE / f'cover{v}' / f'cover{v}-proof/code'
    name = 'verify_cover_38_upper.js' if v == 38 else 'upper-witness-1.js'
    # Override only the console formatting so both witnesses are JSON.
    js = 'console.log=x=>process.stdout.write(typeof x==="string"?x:JSON.stringify(x));require(process.argv[1])'
    obj = json.loads(subprocess.check_output(['node', '-e', js, str(code / name)], cwd=OUT))
    blocks = list(map(frozenset, obj.get('blocks', obj.get('C'))))
    start = int(v == 38)
    points = set(range(start, start + v))
    require(len(set(blocks)) == len(blocks) == 14 and all(len(b) == v // 2 + 1 and b <= points for b in blocks), 'blocks')
    covered = set().union(*(set(itertools.combinations(sorted(b), 3)) for b in blocks))
    require(len(covered) == math.comb(v, 3), 'upper coverage')
    return dict(v=v, blocks=len(blocks), triples=len(covered))


if __name__ == '__main__':
    cases = samples()
    n = 2**90
    near = {'problem': 'exact cancellation', 'A': [[n + 1], [-n]], 'b': [-1, 0], 'y': [n - 1, n]}
    extra = {'weighted_column_minus_one': rejected(verify, near)}
    near.update(A=[[0], [0]], b=[n + 1, -n])
    extra['weighted_rhs_minus_one'] = verify(near)
    extra['boolean'] = rejected(verify, dict(near, b=[True, -n]))
    extra['ragged'] = rejected(verify, dict(near, A=[[0], [0, 0]]))
    extra['decimal'] = rejected(verify, dict(near, y=[0.5, n]))
    tree = dict(
        problem='synthetic integer partition at x=0',
        A=[[2], [-2]],
        b=[1, -1],
        tree=dict(column=0, floor=0, le={'y': [0, 1, 2]}, ge={'y': [1, 0, 2]}),
    )
    save('example_integer_tree.json', tree)
    extra['tree'] = integer_tree(tree)
    extra['tree_swapped_leaf'] = rejected(integer_tree, dict(tree, tree={**tree['tree'], 'ge': tree['tree']['le']}))
    extra['tree_dropped_leaf'] = rejected(integer_tree, dict(tree, tree={k: v for k, v in tree['tree'].items() if k != 'ge'}))
    result = dict(
        python=sys.version.split()[0],
        node=subprocess.check_output(['node', '--version'], text=True).strip(),
        certificates=cases,
        positive=len(cases),
        negative_certificate_mutations=4 * len(cases),
        boundaries=extra,
        partition=accounting(),
        release_units=release_units(),
        repaired_marginals=marginal_regressions(),
        upper=[upper(v) for v in (36, 38)],
        five_pairs=signs(),
    )
    save('cross_check_results.json', result)
    print(result['positive'], result['partition'], result['five_pairs'])
