"""Exercise original and repaired production searches on four fixed X marginal queries."""
from io import BytesIO
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "cover36-proof" / "code"
OUTER = ROOT.parents[1] / "covering-progress-export-2026-12-02.zip"
CASES = [
    {"file": "residual-marginals.js", "p": 4, "q": 5, "s": 1, "at": 18798, "h": [-1, -1, 0, 1, 1, -2, 0, 1, 1, -2, 5], "selected": [1174, 1174, 1225, 1305], "masks": [839, 839, 359, 634, 634, 634, 634, 634, 933, 933, 933, 933, 1705], "px": [0, 4, 3, 2, 5, 0, 3, 0, 0, 0, 0], "sl": 5, "remainingExcess": 13},
    {"file": "two-pair-44-initial.js", "p": 4, "q": 4, "s": 1, "at": 1304, "h": [-1, -1, 0, 0, 1, -1, 0, 0, -1, 0, 6], "selected": [1109, 1178, 1178], "masks": [679, 679, 822, 822, 822, 822, 969, 969, 969, 969, 489, 1385, 374, 111], "px": [0, 1, 6, 5, 2, 0, 2, 0, 0, 0, 1], "sl": 15, "remainingExcess": 14},
    {"file": "independent-raw45.js", "p": 4, "q": 5, "s": 1, "at": 77508, "h": [0, -1, 0, 0, 0, -1, 0, 0, 1, -2, 6], "selected": [1107, 1180, 1180, 1411], "masks": [715, 715, 854, 822, 822, 822, 822, 822, 745, 745, 745, 745, 365], "px": [2, 0, 4, 6, 0, 2, 0, 2, 1, 0, 0], "sl": 4, "remainingExcess": 13},
    {"file": "joint-marginal-finish-sym.js", "p": 4, "q": 4, "s": 0, "at": 12913, "h": [0, 0, 0, 0, -1, 0, 0, 2, -2, 0, 4], "selected": [1187, 1187, 1228], "masks": [574, 1626, 1340, 1370, 922, 922, 922, 917, 869, 869, 869, 869, 373, 347], "px": [2, 6, 0, 0, 5, 2, 0, 1, 0, 1, 0], "sl": 28, "remainingExcess": 14},
]


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


def probe(source, case, expected):
    # Keep candidate order and DFS untouched. Observe the real predicate and its
    # returned filter list. Annotating eligible rows exposes exact mask identity.
    declaration = "function filterX("
    prefix, inside = source.split(declaration, 1)
    row = "dims:[(cut?types.indexOf(z.m&P):0)"
    require(inside.count(row) == 1, "row instrumentation mismatch")
    inside = inside.replace(row, "rawMask:z.m," + row)
    observe = "const ok=dfs(rest,sl,remainingExcess);"
    require(inside.count(observe) == 1, "predicate instrumentation mismatch")
    inside = inside.replace(observe, observe + """
    if (at===fixture.at && String(h)===String(fixture.h)
          && String(selected.map(i=>lows[i].m))===String(fixture.selected)
          && String(px)===String(fixture.px)) {
      const exact = fixture.masks.map(m=>rows.find(row=>row.rawMask===m));
      if(exact.some(row=>!row))throw Error("supplied mask missing from admissible rows");
      const remaining = want.slice();
      for(const row of exact)for(const j of row.dims)remaining[j]--;
      if(rest!==exact.length || remaining.some(v=>v!==0)
         || exact.reduce((n,row)=>n+row.cross,0)!==sl || sl!==fixture.sl
         || exact.reduce((n,row)=>n+row.excess,0)!==remainingExcess
         || remainingExcess!==fixture.remainingExcess)throw Error("row witness violates residual equation");
      observed = {ok, exactRows:exact.length};
    }""")
    needle = "const xFit=filterX(pKeep,sl,hasMate);"
    require(inside.count(needle) == 1, "caller instrumentation mismatch")
    inside = inside.replace(needle, needle + """
    if(observed){
      console.log(JSON.stringify({...observed,retained:xFit.some(([x])=>String(x)===String(fixture.px))}));
      process.exit(0);
    }""")
    # Discard only the production CLI following the complete search definition.
    ending = "return {p,q,s,tally,survivors"
    require(inside.count(ending) == 1, "ambiguous search boundary")
    stop = inside.index("\n}", inside.index(ending)) + 2
    args = [case[k] for k in ("p", "q", "s", "at")] + [case["at"]+1]
    if "function exhausted()" in source:
        args.append(4000000)
    script = ("const fixture=" + json.dumps(case) + ";let observed=null;\n"
              + prefix + declaration + inside[:stop]
              + "\nsearch(" + ",".join(map(str,args)) + ');throw Error("fixture query never observed");')
    run = subprocess.run(["node", "-"], input=script, cwd=SOURCE.parent, capture_output=True, text=True, check=True)
    result = json.loads(run.stdout)
    require(result["ok"] is expected and result["retained"] is expected, f"{case['file']} {case['at']}: {result}")
    return result


def check_loads(c):
    p, q = c["p"], c["q"]
    rows = c["selected"] + c["masks"]
    types = (3, 5, 9, 6, 10, 12, 7, 11, 13, 14, 15)
    loads = [sum((m >> j) & 1 for m in rows) for j in range(11)]
    histogram = [sum((m & 15) == t for m in rows) for t in types]
    require(len(rows)==17 and loads==[9-v+int(j>=p+q) for j,v in enumerate(c["h"])], "integer loads")
    require(histogram==c["px"], "histogram")
    require(sum(m.bit_count()-5 for m in c["masks"])==c["remainingExcess"], "weight")
    y=[9+v for v in c["h"]]
    cost=sum(sum(v for j,v in enumerate(y) if m&(1<<j)) - (50 if c["s"] and m&17==17 else 51) for m in c["masks"])
    require(cost==c["sl"], "cross excess")


def main():
    with ZipFile(OUTER) as outer, ZipFile(BytesIO(outer.read("replay/cover36_verification.zip"))) as original:
        for c in CASES:
            check_loads(c)
            file = c["file"]
            before = probe(original.read("cover36-proof/code/" + file).decode(), c, False)
            after = probe((SOURCE / file).read_text(), c, True)
            print(json.dumps(dict(file=file,raw=c["at"],original=before,repaired=after)),flush=True)
    print("PASS 4/4 exact witnesses, 4 original false rejections, 0 repaired false rejections")


if __name__ == "__main__":
    main()
