"""Disk-backed, fail-closed replay of the finite cases for C(36,19,3)."""
import argparse
from concurrent.futures import ThreadPoolExecutor, wait, FIRST_COMPLETED
from datetime import datetime, timezone
from hashlib import sha256
import json
import os
from pathlib import Path
import runpy
import subprocess
import sys
import time
import traceback
import uuid

BASE = Path(__file__).resolve().parent
PROOF = BASE / "cover36-proof"
RUNS = BASE / "live-results"
LEDGER = BASE / "replay_ledger.jsonl"
sys.dont_write_bytecode = True
from nonsat_plan import units as ns_units, validate as check_ns

def utc():
    return datetime.now(timezone.utc).isoformat(timespec='seconds')

def atomic(path, data):
    temp = path.with_name(path.name + '.new')
    with temp.open('w', encoding='utf-8', newline='\n') as f:
        f.write(data)
        f.flush()
        os.fsync(f.fileno())
    os.replace(temp, path)

def gate():
    smoke_test = BASE.parent / 'smoke_test.py'
    if smoke_test.is_file():
        runpy.run_path(str(smoke_test))['verify_k19']()
        return
    completed = subprocess.run([sys.executable, '-B', str(BASE/'verify_cache_fixes.py')],
        cwd=PROOF, capture_output=True, encoding='utf-8', errors='replace')
    if completed.returncode:
        raise RuntimeError(completed.stdout + completed.stderr)
    lines = completed.stdout.strip().splitlines()
    cases = [json.loads(l) for l in lines[:-1]]
    if len(cases)!=4 or {x['raw'] for x in cases}!={18798,77508,1304,12913} or not all(
        x['original']['ok'] is False and x['original']['retained'] is False and
        x['repaired']['ok'] is True and x['repaired']['retained'] is True for x in cases):
        raise ValueError('Four exact cache regressions required')
    atomic(BASE/'regression-results.json',json.dumps(dict(time=utc(),exit=0,cases=cases),indent=2))

def core_unit():
    return dict(id='raw45-order',stage='A',case='(4,5,1) independent raw order',cmd=['node','../raw_order.cjs'])

def digest_file(path):
    return sha256(path.read_bytes()).hexdigest()

def signatures(units):
    from functools import lru_cache
    by_id={u['id']:u for u in units}
    node_ver=subprocess.check_output(['node','--version']).decode().strip()
    @lru_cache(None)
    def file_sig(path):
        return digest_file(path)
    @lru_cache(None)
    def one(k):
        u=by_id[k]
        cmd=list(map(str,u['cmd']))
        files={BASE/'replay_metrics.cjs'}
        for arg in cmd[1:]:
            path=(PROOF/arg).resolve()
            if path.suffix in {'.py','.cjs','.js'} and path.is_file():
                files.add(path)
            if path.parent==PROOF/'inventories' and path.is_file(): files.add(path)
        if u.get('kind')=='inventory':
            pos=cmd.index('../sat_inventory.cjs')
            files.add(PROOF/'code'/(cmd[pos+1]+'.js'))
        if u.get('kind')=='full44': files.add(PROOF/'code/two-pair-44-initial.js')
        if k=='raw45-order':
            files.update(PROOF/'code'/n for n in ['residual-marginals.js','independent-raw45.js','four-column-projection.js'])
        if k=='sat-check-four-column-projection':
            files.update((PROOF/'inventories').glob('fourgroup-*.json'))
            files.update(PROOF/'code'/n for n in ['trace36-four-group-cut.js','four-column-projection.js'])
        if k=='sat-compare45': files.update([PROOF/'inventories/fourgroup-1-4-5.json',PROOF/'code/residual-marginals.js'])
        if 'sources' in u: files.update(PROOF/part for part in u['sources'])
        if u.get('ns_kind') in ('midinv','c4inv'):
            files.add(PROOF/'inventories'/Path(u['artifact']).name)
        material=[node_ver,u,[one(d) for d in u.get('deps',())],[(p.relative_to(BASE).as_posix(),file_sig(p)) for p in sorted(files)]]
        return sha256(json.dumps(material,sort_keys=True).encode()).hexdigest()
    return {k:one(k) for k in by_id}

def snapshot():
    files = list((PROOF/'code').glob('*.js'))
    files += [x for x in (PROOF/'inventories').iterdir() if x.suffix in {'.json','.jsonl'}]
    files += [x for x in BASE.iterdir() if x.suffix in {'.py','.cjs','.js'} and x.name not in {'check_protected.py','report_replay.py','make_patches.py','run_full_k19.py'}]
    s=sha256()
    for p in sorted(files):
        s.update(p.relative_to(BASE).as_posix().encode()+b'\0'+digest_file(p).encode())
    s.update(subprocess.check_output(['node','--version']))
    return s.hexdigest()

def load_ledger():
    if not LEDGER.exists():
        return []
    rows=[]
    with LEDGER.open('r+b') as f:
        while True:
            start=f.tell()
            line=f.readline()
            if not line: break
            if not line.endswith(b'\n'):
                f.truncate(start)
                break
            rows.append(json.loads(line))
    return rows

def append(row):
    with LEDGER.open('ab',buffering=0) as f:
        f.write(json.dumps(row,separators=(',',':'),ensure_ascii=True).encode()+b'\n')
        os.fsync(f.fileno())

def validate_output(u,output):
    if u['id']=='raw45-order':
        ev=json.loads(output)
        if ev!=dict(sameOrder=True,distinct=177726,cartesianDifference=0,split=35000):
            raise ValueError('raw enumeration mismatch')
    elif 'ns_kind' in u: ev=check_ns(u,output)
    else:
        from sat_plan import validate
        ev=validate(u,output)
    return ev

def launch(u,sig):
    token=uuid.uuid4().hex[:10]
    path=RUNS/u['id']/token
    path.mkdir(parents=True)
    cpu_file=path/'node-cpu.jsonl'
    out=path/'stdout.txt'
    err=path/'stderr.txt'
    cmd=list(map(str,u['cmd']))
    began=time.time()
    base=dict(unit=u['id'],case=u['case'],stage=u['stage'],cmd=cmd,signature=sig,attempt=token,
              start_epoch=began, path=path.relative_to(BASE).as_posix())
    for name in ('lo','hi','indices'):
        if name in u: base[name]=u[name]
    env=dict(os.environ, NODE_OPTIONS='--require "'+(BASE/'replay_metrics.cjs').as_posix()+'"',
             K19_CPU_FILE=str(cpu_file),PYTHONDONTWRITEBYTECODE='1',PYTHONUTF8='1')
    try:
        with out.open('wb') as stdout, err.open('wb') as stderr:
            proc=subprocess.run(cmd,cwd=PROOF,env=env,stdout=stdout,stderr=stderr,stdin=subprocess.DEVNULL)
        cpu=0.0
        if cpu_file.exists():
            for l in cpu_file.read_text().splitlines():
                v=json.loads(l)
                cpu+=(v['user']+v['system'])/1e6
        base.update(exit=proc.returncode,node_cpu_s=round(cpu,4),wall_s=round(time.time()-began,4),end=utc())
        if proc.returncode:
            raise RuntimeError(err.read_text('utf-8',errors='replace')[-1600:] or 'process exited '+str(proc.returncode))
        if cmd[0]=='node' and not cpu_file.exists():
            raise RuntimeError('Missing Node exit accounting')
        output=out.read_text('utf-8',errors='strict')
        ev=validate_output(u,output)
        if not isinstance(ev,dict): raise TypeError('Missing branch evidence')
        if 'python_cpu_s' in ev: base['python_cpu_s']=ev['python_cpu_s']
        if u.get('artifact'):
            base['artifact']=u['artifact']
            base['artifact_sha256']=digest_file(PROOF/u['artifact'])
        base.update(status='passed',evidence=ev)
    except Exception:
        base.update(status='failed',error=traceback.format_exc()[-2400:],end=utc(),wall_s=round(time.time()-began,4))
    atomic(path/'receipt.json',json.dumps(base))
    return base

def valid_artifact(row):
    if not row.get('artifact'): return True
    path=PROOF/row['artifact']
    return path.is_file() and digest_file(path)==row['artifact_sha256']

def lock_coordinator():
    f=(BASE/'coordinator.lock').open('a+b')
    f.seek(0)
    if os.name=='nt':
        import msvcrt
        try: msvcrt.locking(f.fileno(),msvcrt.LK_NBLCK,1)
        except OSError: raise SystemExit('Another replay coordinator owns the release')
    else:
        import fcntl
        fcntl.flock(f.fileno(),fcntl.LOCK_EX | fcntl.LOCK_NB)
    return f

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--workers',type=int,choices=range(1,25),default=24,metavar='1..24')
    parser.add_argument('--after-drain', action='store_true', help='Wait for an active coordinator to finish its current units, then resume.')
    args=parser.parse_args()
    if args.after_drain:
        while True:
            try:
                guard=lock_coordinator()
                break
            except SystemExit:
                time.sleep(10)
    else:
        guard=lock_coordinator()
    if args.after_drain:
        (BASE/'drain.request').unlink(missing_ok=True)
    from sat_plan import units as sat_units
    from report_replay import report
    def priority(u):
        kind=u.get('kind')
        order={'inventory':0,'prefix45':1,'suffix45':2,'full44':3}.get(kind,4)
        return (u['stage'],order,0 if u.get('s')==1 else 1)
    units=sorted([core_unit(),*ns_units(),*sat_units()],key=priority)
    for u in units:
        if u.get('kind') in ('prefix45','suffix45'): u['deps'].append('raw45-order')
        if 'outputs' in u:
            [u['artifact']]=u.pop('outputs')
    by_id={u['id']:u for u in units}
    if len(by_id)!=len(units): raise ValueError('Duplicate unit ID')
    for u in units:
        if u['stage'] not in ('A','B','C','D') or set(u.get('deps',()))-by_id.keys():
            raise ValueError('Invalid dependency: '+u['id'])
        if u['cmd'][0] not in ('node',sys.executable) or any(str(x).lower().endswith(('.log','audit.py')) for x in u['cmd']):
            raise ValueError('Unexpected proof input: '+u['id'])
    from check_manifest import validate as check_manifest
    check_manifest(units)
    atomic(BASE/'replay_manifest.json',json.dumps(units,separators=(',',':')))
    gate()
    version=snapshot()
    sigs=signatures(units)
    RUNS.mkdir(exist_ok=True)
    rows=load_ledger()
    logged={r['attempt'] for r in rows}
    # A durable worker receipt can precede its ledger append if interrupted.
    for f in RUNS.glob('*/*/receipt.json'):
        if f.parent.name not in logged:
            row=json.loads(f.read_text())
            append(row);rows.append(row);logged.add(row['attempt'])
    candidates={}
    for row in rows:
        k=row['unit']
        if row['status']=='passed' and row['signature']==sigs.get(k):
            candidates[k]=row
    done={}
    # Revalidate the saved live stdout against the current validator. Regenerate
    # an absent artifact by rerunning its unit. Dependency order matters here.
    visited=set()
    def recover(k):
        if k in visited: return
        visited.add(k)
        if k not in candidates: return
        u=by_id[k]
        for dep in u.get('deps',()): recover(dep)
        if any(dep not in done for dep in u.get('deps',())): return
        row=candidates[k]
        raw=BASE/row['path']/'stdout.txt'
        if not raw.is_file() or row.get('exit')!=0 or not valid_artifact(row): return
        try:
            row=dict(row,evidence=validate_output(u,raw.read_text('utf-8')))
        except (ValueError,KeyError,IndexError,TypeError):
            return
        done[k]=row
    for k in by_id: recover(k)
    pending=[u for u in units if u['id'] not in done]
    failed={}
    running={}
    workers=args.workers
    print(utc(),f'{len(done)}/{len(units)} verified. Using up to {workers} workers.',flush=True)
    def refresh():
        report(units,done,failed,[u['id'] for u in running.values()],version)
    refresh()
    since=time.monotonic()
    with ThreadPoolExecutor(workers) as pool:
        while pending or running:
            available=workers-len(running)
            if available and not (BASE/'drain.request').exists():
                chosen=[]
                for u in pending:
                    if len(chosen)>=available: break
                    if all(k in done for k in u.get('deps',())):
                        chosen.append(u)
                selected={u['id'] for u in chosen}
                pending=[u for u in pending if u['id'] not in selected]
                for u in chosen:
                    running[pool.submit(launch,u,sigs[u['id']])]=u
            if not running: break
            finished,_=wait(running,timeout=30,return_when=FIRST_COMPLETED)
            for future in finished:
                u=running.pop(future)
                row=future.result()
                append(row)
                if row['status']=='passed': done[u['id']]=row
                else:
                    failed[u['id']]=row
                    print(utc(),u['id'],row['error'],flush=True)
            if time.monotonic()-since>=45:
                refresh();since=time.monotonic()
                print(utc(),len(done),'passed',len(failed),'failed',len(running),'active',flush=True)
    refresh()
    if len(done)!=len(units): return 1
    if snapshot()!=version: raise RuntimeError('Source or input drift: rerun the coordinator on stable sources')
    protected_check = BASE/'check_protected.py'
    if protected_check.is_file():
        if subprocess.run([sys.executable,'-B',str(protected_check)]).returncode: return 1
    report(units,done,failed,[],version,complete=True)
    return 0

if __name__=='__main__':
    raise SystemExit(main())
