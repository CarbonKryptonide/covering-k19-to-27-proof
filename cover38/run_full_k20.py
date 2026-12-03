"""Regenerate and check every required C(38,20,3) branch with a bounded worker pool."""
import argparse
from collections import Counter, defaultdict
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from dataclasses import dataclass
from datetime import datetime, timezone
from hashlib import sha256
import json
import math
import os
from pathlib import Path
import re
import subprocess
import time
import traceback

ROOT = Path(__file__).resolve().parent
CODE = ROOT / 'cover38-proof' / 'code'
LIVE = ROOT / 'live'
LEDGER = ROOT / 'replay_ledger.jsonl'
SUMMARY = ROOT / 'SUMMARY.md'
TRACE = {
    (4, 4): (3886, 4758), (4, 5): (44595, 38472), (4, 6): (3625, 2564),
    (4, 7): (12, 2), (5, 5): (33702, 25275), (5, 6): (507, 82),
}
NON = {
    5: (2, (244, 79, 32, 12, 7, 4, 3, 1, 1)),
    6: (1, (322, 122, 33, 15, 6, 3, 1, 1)),
    7: (0, (150, 59, 26, 7, 4, 1, 1)),
    8: (0, (27, 8, 4, 1, 1)),
}
ISOLATED = {
    5: (567, 1805, 4995, 9261, 11448, 9261, 4995, 1790, 304),
    6: (2841, 8012, 19414, 24663, 24663, 15245, 6332, 2321),
}
CORANK4_TOTAL = dict(complete=2584, roles=1322812, elementary=1061531, cert=261281)
FOUR_TOTAL = dict(nodes=14810, cert=11196)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load(path):
    return json.loads(path.read_text(encoding='utf-8'))


def rows(path):
    return [json.loads(line) for line in path.read_text(encoding='utf-8').splitlines()]


def sha(path):
    with path.open('rb') as f:
        return sha256_file(f)


def sha256_file(f):
    from hashlib import file_digest
    return file_digest(f, 'sha256').hexdigest()


@dataclass(frozen=True)
class Job:
    branch: str
    name: str
    suffix: str
    args: tuple = ()
    needs: tuple = ()
    priority: int = 0

    @property
    def key(self):
        return f'{self.branch}/{self.name}'

    @property
    def directory(self):
        return LIVE / self.branch.replace(':', '-')

    @property
    def output(self):
        return self.directory / f'{self.name}.out'

    @property
    def script(self):
        if self.suffix == 'upper':
            return CODE / 'verify_cover_38_upper.js'
        return CODE / f'screen_cover_38_{self.suffix}.js'


def job_plan():
    plan = []

    def add(branch, name, suffix=None, args=(), needs=(), priority=0):
        plan.append(Job(branch, name, suffix or name, args, needs, priority))

    def slices(branch, suffix, first, end, step, mode=(), tail=(), needs=(), priority=0):
        for i in range(first, end, step):
            j = min(end, i + step)
            add(branch, f'exact-{i:06d}-{j:06d}', suffix, (*mode, i, j, *tail), needs, priority)

    add('upper', 'upper', priority=110)
    for name in ('low1', 'low2', 'low3'):
        add('low', name, priority=14)
    for name in ('corank4_noF', 'corank4_oneF'):
        add('corank4', name, priority=14)
    for mode, name in ((3, 'corank4-two.log'), (4, 'corank4-threeplus.log')):
        add('corank4', name, 'corank4_regular', (mode,), priority=100)
    slices('corank4', 'corank4_exact', 0, 383, 2,
           needs=('corank4-two.log', 'corank4-threeplus.log'), priority=60)
    for u, suffix in ((5, 'iso5_1'), (6, 'iso6_dream_1')):
        first, _ = NON[u]
        for i in range(len(ISOLATED[u])):
            eta = first + i
            add(f'isolated{u}', f'eta-{eta}', suffix, (eta,), priority=30+ISOLATED[u][i]//2000)
    for i in range(6):
        add('corank9', f'group-{i}', 'corank9', (i,), priority=25)
    add('corank10', 'corank10_1', priority=28)
    add('sat3', 'three_high_1', priority=95)
    add('sat3', 'inventory', 'three_endpoint_cached', ('inventory',), priority=95)
    slices('sat3', 'three_endpoint_cached', 0, 4201, 20, needs=('inventory',), priority=45)
    add('sat4', 'four_1', priority=25)
    add('sat4', 'four_2', priority=15)
    add('sat4', 'inventory', 'four_3', ('inventory',), priority=85)
    slices('sat4', 'four_3', 0, 7582, 100, mode=('exact',), needs=('inventory',), priority=35)
    add('sat5', 'sat1', priority=15)
    add('sat5', 'sat2', priority=15)
    for (p, q), counts in TRACE.items():
        for s, n in enumerate(counts):
            branch = f'trace:{p}:{q}:{s}'
            add(branch, 'inventory', 'trace', (p, q, s), priority=80+min(10, n//4000))
            slices(branch, 'trace_oneside', 0, n, 250, mode=('exact',), tail=('traces.json',),
                   needs=('inventory',), priority=40+n//5000)
    for u, (eta, counts) in NON.items():
        for i, n in enumerate(counts):
            branch = f'non:{u}:{eta+i}'
            add(branch, 'inventory', 'inventory', (u, eta+i), priority=66 if n>25 else 64)
            slices(branch, 'alt_canon', int(u<=6), n, 2, mode=('profiles.jsonl',),
                   needs=('inventory',), priority=30+min(20, n//10))
    return plan


def ranged(record, start, end):
    require((record['from'], record['to'], record['excluded']) == (start, end, end-start),
            'Wrong exclusion range')
    return {k: record[k] for k in ('from', 'to', 'excluded', 'nodes', 'cert')}


def validate(job):
    branch, name, suffix, args = job.branch, job.name, job.suffix, job.args
    out = job.output
    artifacts = [out]
    if name == 'inventory':
        if branch.startswith('trace:'):
            p, q, s = args
            n = TRACE[p, q][s]
            record = load(out)
            require((record['p'], record['q'], record['s'], record['survivors'],
                     len(record['examples'])) == (p, q, s, n, n), 'Wrong trace inventory')
            require(len({tuple(z['d']) for z in record['examples']}) == n, 'Duplicate trace')
            target = job.directory/'traces.json'
            if not target.exists() or sha(target)!=sha(out):
                target.write_bytes(out.read_bytes())
            artifacts.append(target)
            return dict(profiles=record['profiles'], candidates=n), artifacts
        if branch.startswith('non:'):
            u, eta = args
            first, counts = NON[u]
            n = counts[eta-first]
            header, *retained = rows(out)
            require((header['u'], header['eta'], header['retained'], len(retained)) ==
                    (u, eta, n, n), 'Wrong middle-corank inventory')
            require(all((z['u'], z['eta']) == (u, eta) and z['first'] for z in retained),
                    'Wrong retained profile')
            if u<=6:
                require(retained[0]['shape']==[] and not any(map(any, retained[0]['m'])),
                        'First profile is not isolated')
            target = job.directory/'profiles.jsonl'
            if not target.exists() or sha(target)!=sha(out):
                target.write_bytes(out.read_bytes())
            artifacts.append(target)
            return dict(profiles=header['total'], retained=n, delegated=int(u<=6)), artifacts
        record = load(out)
        target, native_key, native, count = (
            ('endpoint-inventory.json', 'local', 23832, 4201) if branch=='sat3'
            else ('four-inventory.json', 'ordinaryCases', 180378, 7582)
        )
        path = job.directory/target
        cache = load(path)
        require(record['unique']==count and record[native_key]==native and len(cache['inputs'])==count
                and all(record[k]==v for k,v in cache.get('report', cache.get('inventory')).items()),
                'Wrong endpoint inventory')
        artifacts.append(path)
        return record, artifacts
    if name.startswith('exact'):
        if suffix == 'alt_canon':
            _, start, end = args
            _, *source = rows(job.directory/'profiles.jsonl')
            result = rows(out)
            require(len(result)==end-start, 'Missing middle-corank result')
            require(all(z['index']==i and z['x']==source[i] and z['survivors']==0
                        for i,z in enumerate(result,start)), 'Wrong middle-corank result')
            return dict(excluded=len(result), leaves=sum(z['leaves'] for z in result),
                        canonical=sum(z['canonical'] for z in result)), artifacts
        if suffix == 'corank4_exact':
            start, end = args
            result = rows(out)
            require(len(result)==end-start, 'Missing corank-four result')
            require(all(z['i']==i and z['deferred'] is False and z['unresolved']==0
                        and z['roles']==z['elementary']+z['cert'] and (not z['complete'] or z['E']==0)
                        for i,z in enumerate(result,start)), 'Wrong corank-four result')
            return dict(excluded=len(result), nodes=sum(z['nodes'] for z in result),
                        **{k: sum(z[k] for z in result) for k in CORANK4_TOTAL}), artifacts
        record = load(out)
        if suffix == 'three_endpoint_cached':
            start, end = args
            require(record['open']==[] and record['inventory']['unique']==4201, 'Open three-pair endpoint')
        else:
            start, end = args[1:3]
            require(all(record[k]==0 for k in ('found','unfinished','badCert'))
                    and record['done']==end-start, 'Open exact search leaf')
        return ranged(record,start,end), artifacts
    if suffix == 'corank4_regular':
        data = load(out)
        profiles = data['survive'] if args==(3,) else data
        require(len(profiles)==(23 if args==(3,) else 360), 'Wrong regular profile count')
        require(len({json.dumps(z) for z in profiles})==len(profiles), 'Duplicate regular profile')
        target = job.directory/name
        if not target.exists() or sha(target)!=sha(out):
            target.write_bytes(out.read_bytes())
        artifacts.append(target)
        return dict(profiles=len(profiles)), artifacts
    if suffix in ('upper', 'low1', 'low2', 'corank4_noF', 'corank4_oneF', 'four_2', 'sat2'):
        z = load(out)
        if suffix=='upper':
            blocks = [frozenset(b) for b in z['C']]
            points = range(1,39)
            require(len(blocks)==len(set(blocks))==14 and
                    all(len(b)==20 and b.issubset(points) for b in blocks), 'Invalid upper witness')
            from itertools import combinations
            histogram = Counter(str(sum({a,b,c}<=block for block in blocks))
                                for a,b,c in combinations(points,3))
            require('0' not in histogram and sum(histogram.values())==z['triples']==8436
                    and dict(histogram)==z['histogram'], 'Uncovered triple or wrong upper count')
            return dict(blocks=14, triples=8436, coverage_histogram=z['histogram']), artifacts
        if suffix=='low1':
            require(all(z[k]==[] for k in ('bad1','bad2F','bad2none')), 'Low-corank survivor')
            return dict(retained_graph_counts=z['count']), artifacts
        if suffix=='low2':
            two = [tuple(r[k] for k in ('e','f','b','q','eta')) for r in z['two']]
            require(z['noRegular']==z['one']==[] and sorted(two)==
                    [(0,5,6,3,14),(2,5,5,3,10),(2,5,6,3,10)], 'Wrong corank-three transition')
            return dict(geometry_cases=3), artifacts
        if suffix=='corank4_noF':
            require(z['unitZero']==0 and z['examples']==[], 'No-regular survivor')
        if suffix=='corank4_oneF':
            require(z['tested']==105 and z['surviving']==[], 'One-regular survivor')
        if suffix=='four_2':
            require(z['balanced']==210 and z['noncomplementary']==[], 'Wrong all-low four-pair result')
        if suffix=='sat2':
            require((z['matrices'],z['configs'],z['balanced'])==(243,7776,0) and z['examples']==[],
                    'Wrong five-pair result')
        return z, artifacts
    # These programs have internal terminal assertions. Parse the asserted counts into the ledger.
    text = out.read_text(encoding='utf-8')
    if suffix == 'low3':
        checked = [(int(e),int(edge),int(n)) for e,edge,n in re.findall(
            r'extra: (\d+),\s*edges: (\d+),\s*nodes: (\d+),\s*num10: 0',text)]
        require([z[:2] for z in checked]==[(0,0),(0,1),(2,1)], 'Missing low tuple exclusion')
        return dict(geometry_checked=3, nodes=sum(z[2] for z in checked)), artifacts
    if suffix in ('iso5_1','iso6_dream_1'):
        fields = [int(x) for x in re.findall(r'(?:eta|lows|families|certificates|uncertain|remaining): (\d+)',text)]
        u = int(branch[-1])
        eta, = args
        n = ISOLATED[u][eta-NON[u][0]]
        require(len(fields)==6 and fields[0]==eta and fields[2:]==[n,n,0,0], 'Wrong isolated result')
        return dict(zip(('eta','lows','families','certificates','uncertain','remaining'),fields)), artifacts
    if suffix in ('three_high_1','four_1','sat1'):
        candidates = list(map(int,re.findall(r'candidates: (\d+)',text)))
        cert = list(map(int,re.findall(r'cert: (\d+)',text)))
        expected = {'three_high_1':[0,0,1313,2075], 'four_1':[0,0,225,416], 'sat1':[0,0,7,26]}
        require(candidates==expected[suffix] and len(cert)==4, 'Missing high trace result')
        return dict(candidates=sum(candidates), by_group=candidates, certificates=sum(cert)), artifacts
    if suffix in ('corank9','corank10_1'):
        counts = {k:list(map(int,re.findall(k+r': (\d+)',text)))
                  for k in ('anchors','nodes','cert')}
        if suffix=='corank9':
            counts['lowProfiles']=list(map(int,re.findall(r'lowProfiles: (\d+)',text)))
        require(all(len(v)==(1 if suffix=='corank9' else 3) for v in counts.values()),
                'Missing high-corank result')
        return {k:sum(v) for k,v in counts.items()}, artifacts
    raise ValueError(f'Missing validation for {job.key}')


def append(record):
    with LEDGER.open('a', encoding='utf-8') as f:
        f.write(json.dumps(dict(time=datetime.now(timezone.utc).isoformat(), **record),
                           separators=(',', ':'))+'\n')
        f.flush()
        os.fsync(f.fileno())


def execute(job, fingerprint):
    start = time.monotonic()
    job.directory.mkdir(parents=True, exist_ok=True)
    command = ['node', str(job.script), *map(str,job.args)]
    with job.output.open('wb') as out, job.output.with_suffix('.err').open('wb') as err:
        proc = subprocess.run(command, cwd=job.directory, stdout=out, stderr=err)
    record = dict(unit=job.key, branch=job.branch, fingerprint=fingerprint,
                  seconds=round(time.monotonic()-start,3), exit=proc.returncode)
    try:
        require(proc.returncode==0, f'Node exited {proc.returncode}')
        data, artifacts = validate(job)
        return dict(record,status='pass',data=data,
                    artifacts={p.relative_to(ROOT).as_posix():sha(p) for p in artifacts})
    except Exception as exc:
        return dict(record,status='fail',error=str(exc),log=job.output.relative_to(ROOT).as_posix())


def branch_check(branch, records):
    totals = Counter()
    for r in records:
        totals.update({k:v for k,v in r['data'].items() if type(v) is int})
    if branch=='corank4':
        require(all(totals[k]==n for k,n in CORANK4_TOTAL.items()), 'Corank-four totals differ')
    if branch=='sat4':
        require(all(totals[k]==n for k,n in FOUR_TOTAL.items()), 'Mixed endpoint totals differ')
    if branch=='corank9':
        require([totals[k] for k in ('lowProfiles','anchors','cert')]==[71,429,17253],
                'Corank-nine totals differ')
    return totals


def describe(branch, totals):
    t = totals
    if branch.startswith('non:'):
        return f"{t['retained']} retained, {t['excluded']} excluded here, {t['delegated']} via isolated branch"
    if branch.startswith('trace:'):
        return f"{t['excluded']} / {t['candidates']} native traces, {t['cert']} certificates"
    if branch.startswith('isolated'):
        return f"{t['families']} / {t['families']} families certified"
    if branch=='corank4':
        return f"{t['excluded']} profiles, {t['complete']} low tuples, {t['roles']} role systems, {t['cert']} certificates"
    if branch=='sat3':
        return f"{t['candidates']} high traces, {t['excluded']} endpoints, {t['cert']} endpoint certificates"
    if branch=='sat4':
        return f"{t['candidates']} high traces, {t['balanced']} all-low, {t['excluded']} mixed representatives ({t['ordinaryCases']} native), {t['cert']} mixed certificates"
    if branch=='sat5':
        return f"{t['candidates']} high traces, {t['configs']} sign configurations"
    if branch=='low':
        return f"{t['geometry_checked']} corank-three geometry cases plus the complete low-corank screens"
    if branch=='upper':
        return f"{t['blocks']} distinct blocks, {t['triples']} triples"
    return f"{t['anchors']} anchors, {t['cert']} certificates"


def render(grouped, passed, failed, wall, node, workers):
    lines = []
    pending = []
    closed = 0
    totals_trace = 0
    for branch, jobs in grouped.items():
        complete = [passed[j.key] for j in jobs if j.key in passed]
        unfinished = [j for j in jobs if j.key not in passed]
        runtime = sum(r['seconds'] for r in complete)
        if not unfinished:
            try:
                t = branch_check(branch,complete)
                if branch.startswith('trace:'):
                    totals_trace += t['excluded']
                status, detail = 'PASS', describe(branch,t)
                closed += 1
            except ValueError as exc:
                status, detail = 'FAIL', str(exc)
                pending.append(f'- {branch} aggregate: {exc}')
        else:
            status = 'FAIL' if any(j.key in failed for j in unfinished) else 'Pending'
            detail = f'{len(complete)} / {len(jobs)} units validated'
            pending.append('- '+branch+': '+', '.join(j.name for j in unfinished))
        lines.append(f'| `{branch}` | {status} | {detail} | {runtime:.3f} |')
    require(closed!=51 or totals_trace==157480, 'Wrong aggregate trace inventory')
    integrity = ROOT/'integrity-result.md'
    protected = integrity.read_text(encoding='utf-8') if integrity.exists() else 'Final protected-input comparison pending. Live jobs read regenerated inventories within this workspace.'
    verdict = '[k=20 100% REPAIRED & LIVE-REPLAYED]' if closed==51 and integrity.exists() else f'{closed}/51 live branches confirmed'
    body = '\n'.join([
        '# Live verification of C(38, 20, 3) = 14', '', f'**{verdict}**', '',
        f'Node {node}, up to {workers} concurrent Node workers. Elapsed this invocation {wall:.1f} s. '
        'The table sums successful subprocess elapsed times, which overlap.', '',
        '| Driver branch | Status | Live evidence | Summed seconds |',
        '|---|---|---|---:|', *lines, '',
        '## Search and certificate audit', '',
        'The 24 files under code/ and the serial driver are documented in [PATCHES.md](PATCHES.md). '
        'Live proof credit requires a successful subprocess, complete expected range and exact terminal checks. '
        'Archived logs supply no proof results. The optional portable archive check is recorded separately.', '',
        '## Protected input integrity', '', protected.strip(), '',
        *(['## Outstanding units', '', *pending, ''] if pending else []),
    ])
    part = SUMMARY.with_suffix('.part')
    part.write_text(body,encoding='utf-8')
    os.replace(part,SUMMARY)
    return closed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--workers', type=int, default=12, choices=range(1,13), metavar='1..12')
    args = parser.parse_args()
    LIVE.mkdir(exist_ok=True)
    # The lock is released by Windows when the coordinator exits.
    import msvcrt
    with (LIVE/'runner.lock').open('a+b') as lock:
        lock.seek(0)
        try:
            msvcrt.locking(lock.fileno(),msvcrt.LK_NBLCK,1)
        except OSError:
            raise SystemExit('A cover38 coordinator already holds the lock')
        node = subprocess.check_output(['node','--version'],text=True).strip()
        fingerprint = sha256((
            node + sha(Path(__file__)) + ''.join(sha(p) for p in sorted(CODE.glob('*.js')))
        ).encode()).hexdigest()
        run(args.workers,fingerprint,node)


def run(workers,fingerprint,node):
    start = time.monotonic()
    plan = job_plan()
    grouped = defaultdict(list)
    for job in plan:
        grouped[job.branch].append(job)
    require(len(grouped)==51 and len({j.key for j in plan})==len(plan), 'Bad job plan')
    latest = {r['unit']:r for r in rows(LEDGER) if r.get('fingerprint')==fingerprint}
    passed = {}
    for job in plan:
        r = latest.get(job.key,{})
        if r.get('status')=='pass' and all(f'{job.branch}/{need}' in passed for need in job.needs):
            if all((ROOT/p).is_file() and sha(ROOT/p)==digest for p,digest in r['artifacts'].items()):
                passed[job.key] = r
    failed = {}
    waiting = sorted((j for j in plan if j.key not in passed),key=lambda j:-j.priority)
    active = {}
    print(f'{len(grouped)} branches, {len(plan)} units, {len(passed)} resumed, {workers} workers',flush=True)
    closed = render(grouped,passed,failed,time.monotonic()-start,node,workers)
    with ThreadPoolExecutor(max_workers=workers) as pool:
        while waiting or active:
            for j in list(waiting):
                if len(active)==workers:
                    break
                if all(f'{j.branch}/{need}' in passed for need in j.needs):
                    active[pool.submit(execute,j,fingerprint)] = j
                    waiting.remove(j)
            if not active:
                break
            completed,_ = wait(active,return_when=FIRST_COMPLETED)
            for future in completed:
                job = active.pop(future)
                try:
                    record = future.result()
                except Exception as exc:
                    record = dict(unit=job.key,branch=job.branch,status='fail',
                                  fingerprint=fingerprint,error=str(exc),traceback=traceback.format_exc())
                append(record)
                (passed if record['status']=='pass' else failed)[job.key]=record
                closed = render(grouped,passed,failed,time.monotonic()-start,node,workers)
                print(f"{record['status']:4s} {job.key}  {record.get('seconds',0):8.3f} s  "
                      f"{len(passed)}/{len(plan)} units  {closed}/51 branches  {record.get('error','')}",
                      flush=True)
    if closed!=51:
        raise SystemExit(1)


if __name__=='__main__':
    main()
