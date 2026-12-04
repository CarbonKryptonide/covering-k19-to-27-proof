"""Copy each checker, insert a capture at its successful exit, and run a real case.

Note: Re-extracting all 43 certificates from scratch requires the generated live
inventories (`cover38/live/` from `cover38/run_full_k20.py` and `cover36/live_sat/`
from `cover36/run_full_k19.py`). All 43 extracted certificates are already bundled
in `tcb_audit/certificates/` for immediate standalone verification.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

OUT = Path(__file__).resolve().parent
ROOT = OUT.parent if (OUT.parent / 'cover36').exists() else OUT.parents[1] / 'repaired_release'
SAMPLES = OUT / 'certificates'


def invocation(v, name, wd):
    release = ROOT / f'cover{v}'
    proof = release / f'cover{v}-proof'
    inv = proof / 'inventories'
    live = release / 'live'
    if v == 38:
        def local(group, file):
            shutil.copyfile(live / group / file, wd / file)

        if name == 'corank4_exact':
            for file in ['corank4-two.log', 'corank4-threeplus.log']:
                local('corank4', file)
        if name == 'three_endpoint_cached':
            local('sat3', 'endpoint-inventory.json')
        if name == 'four_3':
            local('sat4', 'four-inventory.json')
        return {
            'trace': ['exact', 0, 500, live / 'trace-4-4-0/traces.json'],
            'trace_oneside': ['exact', 0, 500, live / 'trace-4-4-0/traces.json'],
            'alt_canon': [live / 'non-6-2/profiles.jsonl', 1, 12],
            'iso5_1': [2],
            'iso6_dream_1': [1],
            'four_3': ['exact', 0, 200],
            'three_endpoint_cached': [0, 200],
            'corank9': [0],
        }.get(name, [])
    regular = inv / 'corank4-regular.json'
    for file in {
        'three-pairs-cached': ['endpoint3.json'],
        'u7-empty-triple-anchor': ['u7-empty.json'],
        'corank-four-regular-split': ['c4-tuples-10.json'],
    }.get(name, []):
        (wd / 'inventories').mkdir(exist_ok=True)
        shutil.copyfile(inv / file, wd / 'inventories' / file)
    if name.startswith('nonsat36-'):
        return [inv / 'nonsat-6-2.jsonl', 1, 4]
    if name.startswith('trace36-'):
        s = int('twopair' in name)
        q = 4 if 'r8' in name else 5 if 'r9' in name else 6 if 'r10' in name else 5
        p = 4 if any(z in name for z in ['r8', 'r9', 'r10', 'four-group']) else 5
        if name in ('trace36-all', 'trace36-side-variance', 'trace36-four-group-cut'):
            s, p, q = 1, 4, 7
        raw = release / 'live_sat' / f'{s}-{p}-{q}.json'
        if not raw.exists():
            raw = inv / f'fourgroup-{s}-{p}-{q}.json'
        assert raw.is_file()
        return [s, p, q, 0, 'all', raw]
    return {
        'corank-four-regular-completion-1': [regular, 10, 15, 'all'],
        'corank-four-regular-split': [regular, 10, 0, len(json.loads((inv / 'c4-tuples-10.json').read_text())['tuples'])],
        'corank4-column-orbits': [regular],
        'corank4-joint-roles': [regular, 0, 2],
        'isolated-mid-corank-replays-1': [3],
        'isolated-mid-corank-replays-2': [2],
        'u7-empty-triple-anchor': [0],
        'high-saturated-trace-replay-1': [2, 4, 6],
        'high-coranks-corrected-1': [0],
    }.get(name, [])


def run(job):
    v, path = job
    dest = SAMPLES / (f'{v}-' + path.stem + '.json')
    if dest.exists():
        return
    with tempfile.TemporaryDirectory(dir=OUT / 'tmp') as wd:
        wd = Path(wd)
        src = path.read_text(encoding='utf8')
        name = path.stem.removeprefix('screen_cover_38_')
        args = invocation(v, name, wd)
        if 'if(ok)return p;' in src:
            marker = 'if(ok)return p;'
            insert = 'if(ok){capture(A,b,p);return p;}'
        elif 'report.cert++;return false;' in src:
            marker = 'report.cert++;return false;'
            rhs = 'rhs' if 'BigInt(rhs[' in src else 'b'
            insert = f'capture(A,{rhs},y);' + marker
        else:
            marker = re.search(r'if\(cols\.every[^\n]+?\)\)return true;', src)[0]
            insert = marker.replace('return true;', '{capture(A,b,y);return true;}')
        assert src.count(marker) == 1
        metadata = dict(
            source=path.relative_to(ROOT).as_posix(),
            line=src[: src.index(marker)].count('\n') + 1,
            argv=[str(a).replace(str(ROOT), '$RELEASE').replace('\\', '/') for a in args],
        )
        preamble = """
function capture(A,b,q){
 const fs=require('node:fs');
 if(A.some(r=>r.some(v=>!Number.isSafeInteger(v)))||b.some(v=>!Number.isSafeInteger(v)))
   throw Error('unsafe model coefficient');
 const y=q.map(Number); if(y.some(v=>!Number.isSafeInteger(v)))throw Error('unsafe proposal');
 fs.writeFileSync(process.env.CAPTURE,JSON.stringify({problem:META,A,b,y}));
 process.exit(73);
}
""".replace('META', json.dumps(metadata))
        script = wd / path.name
        script.write_text(src.replace(marker, insert) + '\n' + preamble, encoding='utf8')
        if 'conditional-two-pair-r8' in src:
            shutil.copyfile(path.with_name('conditional-two-pair-r8.js'), wd / 'conditional-two-pair-r8.js')
        cmd = ['node', str(script), *map(str, args)]
        p = subprocess.run(cmd, cwd=wd, capture_output=True, env={**os.environ, 'CAPTURE': str(wd / 'cert.json')}, timeout=260)
        if p.returncode == 73:
            shutil.move(wd / 'cert.json', dest)
            print('OK', dest.stem, flush=True)
        else:
            print('NO', dest.stem, p.returncode, (p.stdout + p.stderr)[-700:].decode(errors='replace'), flush=True)


if __name__ == '__main__':
    (OUT / 'tmp').mkdir(exist_ok=True)
    SAMPLES.mkdir(exist_ok=True)
    jobs = [
        (v, p)
        for v in [36, 38]
        for p in sorted((ROOT / f'cover{v}' / f'cover{v}-proof/code').glob('*.js'))
        if re.search(r'BigInt\((?:rhs|b)\[', p.read_text(encoding='utf8'))
    ]
    if sys.argv[1:]:
        jobs = [j for j in jobs if j[1].stem in sys.argv[1:]]
    with ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(run, jobs))
    if not any((OUT / 'tmp').iterdir()):
        (OUT / 'tmp').rmdir()
