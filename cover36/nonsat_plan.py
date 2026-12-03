"""Nonsaturated coverage manifest. Each numerical interval is half-open."""
import json
import sys
from pathlib import Path

RELEASE = Path(__file__).resolve().parent
PROOF = RELEASE / "cover36-proof"
LIVE = "live/inventories/"
C4 = LIVE + "corank4-regular.json"
HARD = (13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 26, 29, 33)
MID = {5: [365, 143, 41, 15, 8, 4, 3, 1, 1], 6: [353, 134, 37, 17, 6, 4, 1, 1],
       7: [151, 59, 26, 7, 4, 1, 1], 8: [51, 27, 8, 4, 1, 1]}
HIGH = (8, 8, 101, 122, 101, 64, 25, 16, 101, 64, 25, 55, 16, 42, 17, 16)
PREFIX = ["63,455,729", "63,455,1611", "63,455,3591"]
# A graph-specific depth-first enumeration stops at depth three and emits
# complete ordered prefix keys. The same generator continues below each key.
P1 = ["63,207,497", "63,207,851", "63,207,1799"]
P2 = ["63,95,483", "63,95,903"]
P3 = ["63,207,371", "63,207,791"]
PREFIXES = {(5,3,1):P1,(5,3,2):P2,(6,2,1):P1,(6,2,2):P2,
            (7,1,0):PREFIX,(7,1,1):P1,(7,1,2):P2,(7,1,3):P3,
            (7,1,4):P1,(7,1,9):P3,(7,1,10):P3,(7,1,11):P1}
ANCHOR_GRAPHS = {(7,1,i) for i in [5,6,7,8,52,53,54,55]} | {
                 (8,e,i) for e in (0,1) for i in range(4)}
LOW_COUNT = [[0,1,1],[1,1,1],[2,3,3],[3,7,7],[4,17,17],[5,40,40],[6,99,98],
             [7,235,231],[8,574,552],[9,1382,1269],[10,0,2740]]

def require(ok, message):
    if not ok:
        raise ValueError(message)

def unit(key,kind,case,script,args=(),stage="D",deps=(),**kwargs):
    return dict(id="ns-"+key, ns_kind=kind, stage=stage, case=case,
                cmd=["node","code/"+script+".js",*map(str,args)], deps=list(deps), **kwargs)

def mid_file(u,e):
    return LIVE+f"nonsat-{u}-{e}.jsonl"

def units():
    yield unit("c4-inv","c4inv","Corank 4 regular-profile inventory","corank-four-regular-inventory-1",stage="A",artifact=C4)
    yield unit("low","low","Coranks 1 and 2","low-coranks-corrected-1",stage="A")
    yield unit("three","three","Corank 3","corank-three-corrected-1",stage="A")
    yield unit("zero-one","zero","Corank 4, zero or one regular class","corank-four-zero-one-corrected-1",stage="A")
    yield unit("c4-orbits","orbits","Corank 4, fourteen hard profiles","corank4-column-orbits",
               (C4,),stage="A",deps=["ns-c4-inv"],indices=list(HARD))
    for i in range(160):
        if i not in HARD:
            yield unit(f"c4-{i}","c4","Corank 4, direct regular-profile completion","corank-four-regular-completion-1",
                       (C4,i,i+1,"all"),deps=["ns-c4-inv"],lo=i,hi=i+1)
    yield dict(id="ns-gram",stage="D",case="Corank 5, isolated Gram bound",ns_kind="gram",
               cmd=[sys.executable,"-B","../isolated_gram.py"],deps=[])
    for u, sizes in MID.items():
        for e,n in enumerate(sizes,8-u):
            tag=f"mid-{u}-{e}"
            f=mid_file(u,e)
            gen="ns-"+tag+"-inv"
            common=dict(u=u,eta=e)
            yield unit(tag+"-inv","midinv",f"Corank {u}, surplus {e}, graph inventory",
                       "nonsat36-inventory",(u,e),artifact=f,**common)
            name=f"Corank {u}, surplus {e}, graphs"
            for i in range(n):
                if i==0 and u in (5,6):
                    deps=[gen,"ns-gram"] if u==5 else [gen]
                    yield unit(tag+"-isolated","isolated",name,"isolated-mid-corank-replays-"+str(u-4),
                               (e,),deps=deps,lo=0,hi=1,**common)
                elif (u,e,i) in PREFIXES:
                    pf=LIVE+f"nonsat-prefix-{u}-{e}-{i}.json"
                    prefix_id=f"{tag}-{i}-prefix"
                    kwargs=dict(graph_index=i,**common)
                    yield unit(prefix_id+"-inv","prefixinv",name+f" (graph {i} prefix inventory)","nonsat36-anchor-prefix",
                               (f,i,i+1,"inventory"),deps=[gen],artifact=pf,**kwargs)
                    for j in range(len(PREFIXES[u,e,i])):
                        yield unit(prefix_id+f"-{j}","prefix",name+f" (graph {i}, prefix index)",
                                   "nonsat36-anchor-stabilizer",(f,i,i+1,"prefix",pf,j,j+1),
                                   deps=["ns-"+prefix_id+"-inv"],lo=j,hi=j+1,**kwargs)
                elif (u,e,i) in ANCHOR_GRAPHS:
                    yield unit(tag+f"-{i}","midanchor",name,"nonsat36-anchor-stabilizer",(f,i,i+1),
                               deps=[gen],lo=i,hi=i+1,**common)
                else:
                    yield unit(tag+f"-{i}","mid",name,"nonsat36-support",(f,i,i+1),deps=[gen],lo=i,hi=i+1,**common)
    for i,n in enumerate(HIGH):
        f=LIVE+f"high-{i}.json"
        yield unit(f"high-inv-{i}","highinv",f"High-corank group {i} inventory",
                   "high-coranks-corrected-1",(i,"inventory"),group=i,artifact=f)
        for j in range(n):
            yield unit(f"high-{i}-{j}","high",f"High-corank group {i} anchors","high-coranks-corrected-1",
                       (i,j,j+1),deps=[f"ns-high-inv-{i}"],lo=j,hi=j+1,group=i)

def save_artifact(u,stdout):
    path=PROOF/u["artifact"]
    path.parent.mkdir(parents=True,exist_ok=True)
    temp=path.with_suffix(path.suffix+".tmp")
    temp.write_text(stdout.strip()+"\n",encoding="utf-8")
    temp.replace(path)

def read_rows(path):
    return [json.loads(s) for s in (PROOF/path).read_text("utf8").splitlines()]

def identity(x):
    return (x["twins"],json.dumps(x["shape"]),json.dumps(x["m"]))

def validate(t,stdout):
    kind=t["ns_kind"]
    if kind=="midinv":
        rows=[json.loads(s) for s in stdout.splitlines()]
        h,*xs=rows
        u,e=t["u"],t["eta"]
        n=MID[u][e-(8-u)]
        require(h["u"]==u and h["eta"]==e and h["retained"]==len(xs)==n and h["total"]>=n, "Middle inventory horizon")
        require(len({identity(x) for x in xs})==n and all(x["u"]==u and x["eta"]==e and x["first"] for x in xs),"Duplicate or mismatched graph")
        require(xs==read_rows("inventories/"+Path(t["artifact"]).name)[1:],"Regenerated graph order or contents differ")
        x=xs[0]
        require(not x["shape"] and not any(map(any,x["m"])) and x["twins"]==u+e-8 and len(x["m"])==21-2*u-e,"Graph zero is not the isolated geometry")
        save_artifact(t,stdout)
        return {"input_graphs":h["total"],"retained":n}
    x=json.loads(stdout)
    if kind=="low":
        require(x["count"]==LOW_COUNT and x["bad1"]==x["bad2F"]==x["bad2none"]==[], "Low graphs or survivors")
        require([(y["d"],y["x"],y["allowed"]) for y in x["boundary"]]==[(7,[2],[]),(7,[1,1],[]),(8,[1],[]),(9,[],[])],"Low boundary")
        return {"graph_counts":x["count"],"boundary_cases":4,"survivors":0}
    if kind=="three":
        require(x==dict(costScreenCases=21,anchoredGroups=7,nodes=17647,leaves=2,elementary=4074,certificates=22),"Corank three completion")
        return x
    if kind=="zero":
        require(x==dict(noRegularChecks=219,oneRegularCases=2,coordinateNodes=38322,coordinateAnchors=18),"Corank four coordinate completion")
        return x
    if kind=="c4inv":
        hard=[i for i,r in enumerate(x) if r["E"]==0 and r["R"][:2]==[7736,8128]]
        require(len(x)==160 and tuple(hard)==HARD and sum(r["E"]>0 for r in x)==7,"Corank four inventory partition")
        require(x==json.loads((PROOF/"inventories/corank4-regular.json").read_text()),"Corank four regenerated identities differ")
        save_artifact(t,stdout)
        return {"profiles":160,"hard_indices":hard}
    if kind=="orbits":
        require(len(x)==50 and len({r["rep"] for r in x})==50 and sum(r["covered"] for r in x)==374,"Orbit partition")
        require(all(r["open"]==0 and r["cert"]==r["nodes"]==1 and r["covered"]>=1 for r in x),"Orbit certificate")
        return {"profiles":14,"graph_indices":list(HARD),"tuples":374,"certificates":50,"open":0}
    if kind=="c4":
        require(x["i"]==t["lo"] and x["open"]==0 and x["checked"]==x["elementary"]+x["cert"] and x["checked"]>=x["tuples"]>0,"Incomplete corank four profile")
        return {k:x[k] for k in ("i","tuples","checked","elementary","cert","open")}
    if kind=="gram":
        require(x["survivors"]==[] and x["hits"]==[[3,3,3,4],[3,3,4,6],[4,4,5,5],[4,6,6,6]],"Isolated residual Gram cut")
        return x
    if kind=="isolated":
        require(x["u"]==t["u"] and x["eta"]==t["eta"] and x["remaining"]==x["uncertain"]==0 and x["lows"]>0 and x["cases"]==x["certificates"]>0,"Open or empty isolated replay")
        return x
    if kind in ("mid","midanchor","prefix","prefixinv"):
        i=t["graph_index"] if kind.startswith("prefix") else t["lo"]
        graph=read_rows(mid_file(t["u"],t["eta"]))[1+i]
        require(x["index"]==i and x["x"]==graph,"Wrong middle graph")
        if kind=="prefixinv":
            require(x["keys"]==PREFIXES[t["u"],t["eta"],i],"Prefix inventory mismatch")
            save_artifact(t,stdout)
            return {"graph":i,"keys":x["keys"]}
        require(x["survivors"]==0,"Middle survivor")
        if kind=="prefix":
            require(x["from"]==t["lo"] and x["to"]==t["hi"] and x["keys"]==PREFIXES[t["u"],t["eta"],i][t["lo"]:t["hi"]] and x["lowProfiles"]>=0 and x["nodes"]>=x["anchors"]>=0,"Prefix completion mismatch")
            if (t["u"],t["eta"],i)==(7,1,0):
                require(x["lowProfiles"]>0 and x["anchors"]>0,"Unexpected empty last-graph prefix")
        if kind=="midanchor":
            require(x["keys"] is None and x["from"] is None and x["to"] is None and x["nodes"]>=x["anchors"]>=0,"Incomplete full-graph anchor solve")
        return {k:v for k,v in x.items() if k!="x"}
    if kind in ("high","highinv"):
        i=t["group"]
        rank,eta=(10,1-i) if i<2 else (9,3 if i==2 else 2 if i==3 else 1 if i<8 else 0)
        require((x["i"],x["corank"],x["eta"])==(i,rank,eta),"Wrong high group")
        if kind=="highinv":
            n=HIGH[i]
            jobs=x["jobs"]
            require(len(jobs)==n==len({(tuple(z["L"]),z["anchor"]) for z in jobs}),"High anchor inventory mismatch")
            require(x["graph"]["corank"]==rank and x["graph"]["eta"]==eta,"Wrong high graph")
            save_artifact(t,stdout)
            return {"group":i,"rank":rank,"eta":eta,"anchors":n,"profiles":x["profiles"]}
        expected=json.loads((PROOF/(LIVE+f"high-{i}.json")).read_text("utf8"))
        require(x["inventory"]==len(expected["jobs"])==HIGH[i] and x["jobs"]==expected["jobs"][t["lo"]:t["hi"]] and x["profiles"]==expected["profiles"],"Regenerated high anchors differ")
        require((x["start"],x["end"],x["anchors"],x["open"])==(t["lo"],t["hi"],t["hi"]-t["lo"],0) and x["nodes"]>=x["anchors"],"High anchor incomplete")
        return x
    raise ValueError(f"Unknown nonsaturated unit: {kind}")
