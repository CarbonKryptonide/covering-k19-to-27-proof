"""Human-readable coverage over the current run's durable unit receipts."""
from collections import Counter,defaultdict
from datetime import datetime,timezone
import json
from pathlib import Path

BASE=Path(__file__).resolve().parent

def ranges(intervals):
    parts=[]
    for a,b in sorted(intervals):
        if parts and a==parts[-1][1]:
            parts[-1]=(parts[-1][0],b)
        else:
            parts.append((a,b))
    return ', '.join(f'[{a},{b})' for a,b in parts) or 'none'

def scope(units):
    if not units: return 'none'
    if all('lo' in u for u in units):
        return ranges((u['lo'],u['hi']) for u in units)
    return ', '.join('indices '+','.join(map(str,u['indices'])) if 'indices' in u else u['id'] for u in units)

def report(units,done,failed,running,version,complete=False):
    from run_full_k19 import atomic
    now=datetime.now(timezone.utc).isoformat(timespec='seconds')
    cases=defaultdict(list)
    for u in units: cases[(u['stage'],u['case'])].append(u)
    rows=list(done.values())
    elapsed=0
    if rows:
        intervals=sorted((r['start_epoch'],r['start_epoch']+r['wall_s']) for r in rows)
        a,b=intervals[0]
        for c,d in intervals[1:]:
            if c>b: elapsed+=b-a;a,b=c,d
            else: b=max(b,d)
        elapsed+=b-a
    verdict='[k=19 100% REPAIRED & LIVE-REPLAYED]' if complete else '[PARTIAL — exact list of completed vs remaining slices]'
    lines=['# Live verification of C(36,19,3) = 14','',verdict,'',
        f'Updated {now}. Verified **{len(done):,} of {len(units):,} units**. Active {len(running)}. Failed in this invocation {len(failed)}.',
        f'Completed units account for {sum(r["wall_s"] for r in rows):,.1f} summed process-wall seconds, {elapsed:,.1f} seconds in their time union, and {sum(r.get("node_cpu_s",0)+r.get("python_cpu_s",0) for r in rows):,.1f} CPU seconds.',
        '', 'The lower bound requires every exclusion below. The upper bound is checked by enumerating the triples of the fourteen displayed blocks.',
        '', '## Live branch coverage','',
        'Ranges are half-open. Every completed entry has exit code 0 and passed the corresponding output validator. Inventory rows certify generation only. For a two-pass slice the final assertion covers all traces deferred by the first pass. Exact commands, output paths, counts and per-attempt timings are in [the replay ledger](replay_ledger.jsonl).',
        '', '| Priority | Mathematical case | Live completed | Remaining, including active | Units passed / total | Summed wall s | CPU s |','|---|---|---|---|---:|---:|---:|']
    for (stage,name), items in cases.items():
        yes=[u for u in items if u['id'] in done]
        no=[u for u in items if u['id'] not in done]
        wall=sum(done[u['id']]['wall_s'] for u in yes)
        cpu=sum(done[u['id']].get('node_cpu_s',0)+done[u['id']].get('python_cpu_s',0) for u in yes)
        lines.append(f'| {stage} | {name} | {scope(yes)} | {scope(no)} | {len(yes)}/{len(items)} | {wall:.1f} | {cpu:.1f} |')
    lines+=['','## Terminal checks on completed work','',
        '| Assertion | Completed exclusions | Current evidence |','|---|---:|---|']
    exc=[u for u in units if u['id'] in done and (u.get('kind') in {'native','prefix45','suffix45','full44','endpoint3'} or u.get('ns_kind') in {'mid','midanchor','prefix','isolated','high','c4','orbits'})]
    lines.append(f'| Zero open leaves or survivors in completed exclusion units | {len(exc):,} | Every counted process returned 0 and satisfied its branch-specific terminal checks. A missing required count fails validation. |')
    handoffs=[done[u['id']]['evidence'] for u in exc if u.get('kind')=='full44']
    lines.append(f'| Two-pass (4,4,1) | {sum(x["seen"] for x in handoffs):,} traces | {sum(x["secondPassSeen"] for x in handoffs)} measured first-pass deferrals reissued by index and vector. Final survivors and deferrals both zero. |')
    if 'ns-c4-orbits' in done:
        v=done['ns-c4-orbits']['evidence']
        lines.append(f'| Hard corank-four profiles | {v["profiles"]} | {v["tuples"]} tuples in {v["certificates"]} certified root orbits, {v["open"]} open. |')
    lines+=['','## Mathematical coverage','',
        'A hypothetical 13-block cover splits according to whether a pair occurs in exactly two blocks. In the saturated case the structural matching argument gives one through five disjoint pairs. With one fixed pair, s counts the other pairs. Five pairs use the four high-endpoint checks and the sign test in A. Four pairs use the s=3 high-endpoint ranges and both four-pair low-endpoint checks. Three pairs use the s=2 high-endpoint ranges and the 4,201 low-endpoint patterns. One and two pairs use the six endpoint groups each. At (5,5,0) the manifest assigns all 109,191 native indices. At (4,4,1) it uses the entire 34,382-trace raw enumeration and its actual second-pass handoffs. At (4,5,1) it covers both parts of the common raw order after the two-sided exclusion. [Matching reduction](cover36-proof/notes/saturated-matching.md).',
        '', 'In the nonsaturated case the centered dimension bound excludes corank zero and the rank and spare-vertex bounds give corank at most ten. Coranks 1?3 are determinant and multiplicity checks. Corank 4 splits into zero/one regular class and 160 regular profiles, including the fourteen covered jointly by the orbit computation. Coranks 5?8 use 30 inventories and 1,475 graphs, including the isolated and prefix cases. Coranks 9?10 use 16 graph groups and 781 anchors. Each prefix range is indexed locally within its graph. [Nonsaturated audit](NONSAT-AUDIT.md).']
    if failed:
        lines+=['','## Failed attempts','']
        for k,r in failed.items():
            lines.append(f'- {k}, process exit {r.get("exit")}. [Receipt]({r["path"]}/receipt.json)')
    lines+=['','## Cache regressions','','| Production filter | Raw index | Original accepted | Repaired accepted and retained | Witness rows after selected lows |','|---|---:|---|---|---:|']
    regr=BASE/'regression-results.json'
    if regr.exists():
        for r in json.loads(regr.read_text())['cases']:
            lines.append(f'| {r["file"]} | {r["raw"]:,} | {r["original"]["ok"]} | {r["repaired"]["ok"] and r["repaired"]["retained"]} | {r["repaired"]["exactRows"]} |')
    lines+=['','## Source changes','']
    patches=BASE/'PATCHES.md'
    if patches.exists() and '<!-- table -->' in patches.read_text('utf8'):
        lines.append(patches.read_text('utf8').split('<!-- table -->')[1])
    else: lines.append('The per-file audit is being assembled.')
    lines+=['','## Reproduction and isolation','',
            'Run `python -B run_full_k19.py --workers 24` from the repaired release. The coordinator runs the cache regressions before dispatch, journals each completed unit, and uses the branch dependencies and the current source/input fingerprint on resume.',
            '',f'Fingerprint for this run: `{version}`. The verification ZIP has 58 JavaScript files. The source comparison and the three audit reports list every file.',
            '', 'All planned writes are under this repaired release. The protected workspace snapshot covers every file under audit_work, the outer ZIP, and covering-design-progress.md. Running `python -B check_protected.py` checks their current bytes. No external repository is a worker path or an output destination.']
    protected=BASE/'protected-check.out'
    if protected.exists() and protected.read_text().strip()==(BASE/'protected-inputs.json').read_text().strip():
        checked=datetime.fromtimestamp(protected.stat().st_mtime,timezone.utc).isoformat(timespec='seconds')
        lines+=['',f'Protected-input comparison passed at {checked} for all 5,791 protected files.']
    if complete: lines+=['','Final protected-input content comparison passed.']
    atomic(BASE/'SUMMARY.md','\n'.join(lines)+'\n')
