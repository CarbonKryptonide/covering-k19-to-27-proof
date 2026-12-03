"""Saturated k=19 replay, including exact first/second-pass and two-sided prerequisites."""
import itertools
import json

NATIVE = {
    (0,4,4):3690, (0,4,5):80026, (0,4,6):10113, (0,5,5):109191, (0,4,7):2077, (0,5,6):2772,
    (1,4,5):96768, (1,4,6):13124, (1,5,5):134144, (1,4,7):1576, (1,5,6):2254,
    (2,4,6):31096, (2,5,5):42095, (2,4,7):72, (2,5,6):93,
    (3,4,6):5371, (3,5,5):8090, (3,4,7):6, (3,5,6):18,
}

def node(script, *args):
    return ["node", "--require", "../sat_console.cjs", script, *map(str,args)]

def command(stage, name, script, *args, **kw):
    return dict(id=f"sat-{name}",stage=stage,case=name,kind=name,
                cmd=node("code/"+script+".js",*args),**kw)

def pieces(a,b,size):
    return ((i,min(b,i+size)) for i in range(a,b,size))

def units():
    for name in ("upper-witness-1","five-saturated-pairs-1","five-saturated-pairs-2",
                 "four-pairs-low-endpoints-1","four-pairs-low-endpoints-2",
                 "conditional-two-pair-r8-complete","conditional-two-pair-r9",
                 "check-four-column-projection","r8-single-pair-two-sided",
                 "r9-single-pair-two-sided","r10-one-sided-1","r10-two-sided"):
        yield command("A",name,name)
    for (s,p,q),n in NATIVE.items():
        tag=f"{s}-{p}-{q}"
        if s < 2 and p == 4 and q < 7:
            gen, ref = "trace36-four-group-cut", f"inventories/fourgroup-{tag}.json"
        else:
            gen = "trace36-all" if s < 2 else "high-saturated-trace-replay-1"
            ref = f"inventories/{tag}.json" if s <= 2 else None
        dest=f"../live_sat/{tag}.json"
        stage="A" if (s,p,q)==(1,4,5) else ("B" if s < 2 else "C")
        inv_id=f"sat-inventory-{tag}"
        yield dict(id=inv_id,stage=stage,case=f"Inventory (p,q,s)=({p},{q},{s})",kind="inventory",
                   cmd=node("../sat_inventory.cjs",gen,s,p,q,n,dest,*([ref] if ref else [])),
                   s=s,p=p,q=q,total=n,ref=bool(ref),artifact=dest)
        if (s,p,q)==(1,4,5):
            yield command("A","compare45","independent-raw45","compare45",deps=[inv_id])
            continue
        deps=[inv_id]
        if s < 2 and p+q <= 10:
            reduction=("r8-single-pair-two-sided" if p+q==8 else
                       "r9-single-pair-two-sided" if p+q==9 else
                       "r10-one-sided-1" if s==0 else "r10-two-sided")
            deps.append("sat-"+reduction)
            solver="joint-marginal-cached-sym"
        else:
            solver="trace36-all" if s<2 else "high-saturated-trace-replay-1"
        for lo,hi in pieces(0,n,256):
            args=(p,q,s) if solver=="joint-marginal-cached-sym" else (s,p,q)
            yield dict(id=f"sat-native-{tag}-{lo}-{hi}",stage=stage,case=f"({p},{q},{s}) native",
                       kind="native",s=s,p=p,q=q,total=n,lo=lo,hi=hi,deps=deps,
                       cmd=node("code/"+solver+".js",*args,lo,hi,dest))
    for a,b,kind,solver in ((0,35000,"prefix45","residual-marginals"),
                            (35000,177726,"suffix45","independent-raw45"),
                            (0,34382,"full44","two-pair-44-finish")):
        deps=(["sat-conditional-two-pair-r8-complete","sat-check-four-column-projection"] if kind=="full44" else
              ["sat-conditional-two-pair-r9","sat-check-four-column-projection","sat-compare45"])
        for lo,hi in pieces(a,b,500 if kind=="full44" else 1500):
            args=(4,5,1,lo,hi) if kind=="prefix45" else ("solve45",lo,hi) if kind=="suffix45" else (lo,hi)
            yield dict(id=f"sat-{kind}-{lo}-{hi}",stage="B",case=("raw (4,4,1) both passes" if kind=="full44"
                       else f"raw (4,5,1) {kind[:-2]}"),kind=kind,lo=lo,hi=hi,total=34382 if kind=="full44" else 177726,
                       deps=deps,cmd=node("code/"+solver+".js",*args))
    for lo,hi in pieces(0,4201,24):
        yield dict(id=f"sat-endpoint3-{lo}-{hi}",stage="C",case="Three-pair low endpoints",kind="endpoint3",
                   total=4201,lo=lo,hi=hi,cmd=node("code/three-pairs-low-endpoint-replay-1.js",lo,hi,1000000))

def want(z,**values):
    for k,v in values.items():
        if k not in z or z[k] != v:
            raise ValueError(f"{k}: expected {v!r}, observed {z.get(k)!r}")

def validate(unit,stdout):
    kind=unit["kind"]
    rows=[json.loads(line) for line in stdout.splitlines() if line.strip()]
    z=rows[-1]
    lo,hi=unit.get("lo",0),unit.get("hi",0)
    if kind=="inventory":
        want(z,s=unit["s"],p=unit["p"],q=unit["q"],candidates=unit["total"],
             distinct=unit["total"],referenceMatched=unit["ref"])
        return z
    if kind=="native":
        want(z,s=unit["s"],p=unit["p"],q=unit["q"],candidates=unit["total"],
             **{"from":lo,"to":hi,"excluded":hi-lo,"found":0,"unfinished":0,"badCert":0})
        if "tally" in z:
            want(z["tally"],seen=hi-lo,witness=None)
            want(z,survivors=[])
        else:
            want(z,done=hi-lo)
        return {k:v for k,v in z.items() if k not in ("tally","survivors")}
    if kind=="prefix45":
        want(z,p=4,q=5,s=1,survivors=[])
        want(z["tally"],seen=hi-lo,n=177726,withPossibleY=0)
        return {"seen":hi-lo,"n":177726,"survivors":0,"xNodes":z["tally"]["xNodes"]}
    if kind=="suffix45":
        want(z,**{"from":lo,"to":hi,"n":177726,"seen":hi-lo,"witness":None,"withPossibleY":0,"deferred":[],"survivors":[]})
        return z
    if kind=="full44":
        want(z,**{"from":lo,"to":hi,"total":34382,"seen":hi-lo,"deferred":[],"survivors":[],"witness":None,
                  "secondPassSeen":len(z["firstPassDeferred"])})
        return z
    if kind=="endpoint3":
        want(z["inventory"],local=23832,unique=4201)
        want(z,**{"from":lo,"to":hi,"excluded":hi-lo,"open":[]})
        return z
    if kind=="compare45":
        want(z,raw=177726,baseline=96768,baselineLive=60688,liveMissingButMomentImpossible=504)
    elif kind=="upper-witness-1":
        want(z,triples=7140)
        blocks=[frozenset(b) for b in z["blocks"]]
        if len(set(blocks))!=14 or any(len(b)!=19 or min(b)<0 or max(b)>=36 for b in blocks):
            raise ValueError("Witness block cardinality")
        if any(not any(set(t)<=b for b in blocks) for t in itertools.combinations(range(36),3)):
            raise ValueError("Uncovered triple")
        return {"blocks":14,"triples":7140,"min":z["min"]}
    elif kind=="five-saturated-pairs-1":
        if len(rows)!=4: raise ValueError("Expected four endpoint groups")
        for a,(p,q,prof,n) in zip(rows,[(4,7,2265,4),(5,6,5321,16),(4,6,11178,307),(5,5,20087,571)]):
            want(a,p=p,q=q,profiles=prof,done=n,excluded=n,cert=n,nodes=n,found=0,unfinished=0,badCert=0)
        return {"groups":rows}
    elif kind=="five-saturated-pairs-2":
        want(z,matrices=243,configs=7776,anchorOK=192,balanced=0,examples=[])
    elif kind=="four-pairs-low-endpoints-1":
        want(z,balanced=210,noncomplementary=[])
    elif kind=="four-pairs-low-endpoints-2":
        want(z,solved=7582,bad=[])
        want(z["report"],excluded=7582,nodes=14814,cert=11198,unfinished=0,found=0,badCert=0)
    elif kind=="conditional-two-pair-r8-complete":
        want(rows[0],raw=39011,candidates=213)
        want(rows[1],checked=213)
        want(z,total=6698826,xpass=70021,both=0)
    elif kind=="conditional-two-pair-r9":
        want(rows[0],marked=442720,passP4=56144,candidates=172)
        want(z,checked=172,both=0)
    elif kind=="r8-single-pair-two-sided":
        want(z["first"],n=19840)
        if len(z["last"])!=2 or any(a["XYpass"] for a in z["last"]): raise ValueError("Open two-sided trace")
        return {"input":19840,"completeMarginals":2,"both":0}
    elif kind=="r9-single-pair-two-sided":
        want(z,n=55813,passP4=8699,bothFreeMasksChecked=512)
        want(z["tally"],survivors=1)
        # The executable exhausts both-free masks after identifying its unique intermediate trace.
        return {"input":55813,"bothFreeMaskSurvivors":0}
    elif kind in ("r10-one-sided-1","r10-two-sided"):
        if len(rows)!=2: raise ValueError("Expected two endpoint groups")
        for a,(p,q,n) in zip(rows,[(4,6,219864),(5,5,238963)] if kind=="r10-one-sided-1" else [(4,6,344473),(5,5,387556)]):
            want(a,p=p,q=q,profiles=n,survivors=0)
        return {"groups":rows}
    elif kind=="check-four-column-projection":
        want(z,profiles=873,allowed=12,checkedInventories=12,independentEnumerationsAgree=True)
    else:
        raise ValueError(f"Unknown saturated unit {kind}")
    return z

