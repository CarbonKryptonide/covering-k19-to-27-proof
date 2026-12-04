"""python tiny_farkas_verifier.py cert.json [...]
python tiny_farkas_verifier.py --partition domains.json partition.json
Index coverage is relative to the independently declared domain sizes.
"""
import argparse
import json
import sys
from pathlib import Path


def require(ok, message):
    if not ok:
        raise ValueError(message)


def unique_object(items):
    obj = {}
    for k, v in items:
        require(k not in obj, f'duplicate field {k}')
        obj[k] = v
    return obj


def reject_number(s):
    raise ValueError(f'non-integer token {s}')


def load(path):
    return json.loads(Path(path).read_text(encoding='utf-8'),
                      object_pairs_hook=unique_object, parse_float=reject_number,
                      parse_constant=reject_number)


def vector(xs):
    return type(xs) is list and all(type(x) is int for x in xs)


def verify(cert):
    require(type(cert) is dict and set(cert) == {'problem', 'A', 'b', 'y'}, 'fields')
    A, b, y = cert['A'], cert['b'], cert['y']
    require(vector(b) and vector(y) and len(b) == len(y) > 0, 'row vectors')
    require(type(A) is list and len(A) == len(y) and all(map(vector, A)), 'matrix')
    n = len(A[0])
    require(all(len(row) == n for row in A), 'ragged matrix')
    require(all(v >= 0 for v in y), 'negative multiplier')
    rhs = sum(v*w for v, w in zip(b, y))
    require(rhs < 0, 'nonnegative right-hand side')
    columns = [sum(v*w for v, w in zip(col, y)) for col in zip(*A)]
    require(all(z >= 0 for z in columns), 'negative weighted column')
    return dict(rows=len(A), columns=n, weighted_b=rhs,
                minimum_weighted_column=min(columns, default=None))


def partition(domains, manifest):
    require(type(domains) is dict and bool(domains) and type(manifest) is dict
            and manifest.keys() == domains.keys(), 'domain names')
    units = set()
    total = 0
    for name, end in domains.items():
        require(type(end) is int and end >= 0, 'domain size')
        require(type(manifest[name]) is list, 'slice list')
        intervals = []
        for row in manifest[name]:
            require(type(row) is list and len(row) == 3, 'slice record')
            start, stop, unit = row
            require(type(start) is int and type(stop) is int
                    and 0 <= start < stop <= end, 'slice bounds')
            require(type(unit) is str and unit and unit not in units, 'unit identity')
            units.add(unit)
            intervals.append((start, stop))
        cursor = 0
        for start, stop in sorted(intervals):
            require(start == cursor, f'{name} gap or overlap at {cursor}')
            cursor = stop
        require(cursor == end, f'{name} trailing gap')
        total += cursor
    return dict(domains=len(domains), slices=len(units), indices=total)


def units(plan, receipts):
    """One exit-zero receipt per named obligation and no extra obligations."""
    require(type(plan) is list and bool(plan) and all(type(k) is str and k for k in plan),
            'plan entries')
    require(len(set(plan)) == len(plan), 'duplicate planned unit')
    require(type(receipts) is dict and set(plan) == receipts.keys(), 'receipt names')
    require(all(type(v) is int and v == 0 for v in receipts.values()), 'failed unit')
    return dict(matched_units=len(plan))


def integer_tree(doc):
    """A split covers every integer value at a column. Rebuild both child LPs."""
    require(type(doc) is dict and set(doc) == {'problem','A','b','tree'}, 'tree fields')
    A, b = doc['A'], doc['b']
    require(vector(b) and type(A) is list and len(A) == len(b) > 0 and
            all(map(vector, A)) and all(len(r) == len(A[0]) for r in A), 'root matrix')
    n = len(A[0])

    def visit(node, rows, rhs):
        require(type(node) is dict, 'tree node')
        if set(node) == {'y'}:
            verify(dict(problem=doc['problem'], A=rows, b=rhs, y=node['y']))
            return 1
        require(set(node) == {'column','floor','le','ge'}, 'split fields')
        j, k = node['column'], node['floor']
        require(type(j) is int and 0 <= j < n and type(k) is int, 'split coordinate')
        bound = [int(t == j) for t in range(n)]
        left = visit(node['le'], rows+[bound], rhs+[k])
        right = visit(node['ge'], rows+[[-v for v in bound]], rhs+[-k-1])
        return left + right

    return dict(certified_integer_leaves=visit(doc['tree'], A, b))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files', nargs='+')
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument('--partition', action='store_true')
    modes.add_argument('--units', action='store_true')
    modes.add_argument('--tree', action='store_true')
    args = parser.parse_args()
    if (args.partition or args.units) and len(args.files) != 2:
        parser.error('supply the independent plan and its manifest')
    try:
        if args.partition or args.units:
            check = partition if args.partition else units
            print(json.dumps(check(*map(load, args.files))))
        else:
            for file in args.files:
                check = integer_tree if args.tree else verify
                print(json.dumps({'file': file, **check(load(file))}))
    except (OSError, ValueError) as error:
        sys.exit(f'REJECT: {error}')
