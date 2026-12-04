"""Standalone verification suite for the k=19..27 covering-design archival release.

Checks:
  1. SHA-256 manifest integrity for every file in the release bundle.
  2. Node.js syntax check (`node --check`) for every JavaScript file in the release.
  3. k=19 (cover36): upper witness + all 4 repaired cache-regression integer witnesses (18798, 1304, 77508, 12913).
  4. k=20 (cover38): upper witness + 78 synthetic BigInt Farkas sign/cancellation tests + repaired CLI spot checks.
  5. k=21 (cover40): upper witness + sat5 + repaired non:7:0 inventory check (61 patterns, 59 retained, no crash).
  6. k=29..30: full live execution of k22-to-30/verify_cover_56_58.js.
  7. Independent TCB certificate, partition, unit receipt, and integer split-tree checks.
"""
import hashlib
import json
import os
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent

CASES_K19 = [
    {"file": "residual-marginals.js", "p": 4, "q": 5, "s": 1, "at": 18798, "h": [-1, -1, 0, 1, 1, -2, 0, 1, 1, -2, 5], "selected": [1174, 1174, 1225, 1305], "masks": [839, 839, 359, 634, 634, 634, 634, 634, 933, 933, 933, 933, 1705], "px": [0, 4, 3, 2, 5, 0, 3, 0, 0, 0, 0], "sl": 5, "remainingExcess": 13},
    {"file": "two-pair-44-initial.js", "p": 4, "q": 4, "s": 1, "at": 1304, "h": [-1, -1, 0, 0, 1, -1, 0, 0, -1, 0, 6], "selected": [1109, 1178, 1178], "masks": [679, 679, 822, 822, 822, 822, 969, 969, 969, 969, 489, 1385, 374, 111], "px": [0, 1, 6, 5, 2, 0, 2, 0, 0, 0, 1], "sl": 15, "remainingExcess": 14},
    {"file": "independent-raw45.js", "p": 4, "q": 5, "s": 1, "at": 77508, "h": [0, -1, 0, 0, 0, -1, 0, 0, 1, -2, 6], "selected": [1107, 1180, 1180, 1411], "masks": [715, 715, 854, 822, 822, 822, 822, 822, 745, 745, 745, 745, 365], "px": [2, 0, 4, 6, 0, 2, 0, 2, 1, 0, 0], "sl": 4, "remainingExcess": 13},
    {"file": "joint-marginal-finish-sym.js", "p": 4, "q": 4, "s": 0, "at": 12913, "h": [0, 0, 0, 0, -1, 0, 0, 2, -2, 0, 4], "selected": [1187, 1187, 1228], "masks": [574, 1626, 1340, 1370, 922, 922, 922, 917, 869, 869, 869, 869, 373, 347], "px": [2, 6, 0, 0, 5, 2, 0, 1, 0, 1, 0], "sl": 28, "remainingExcess": 14},
]


def require(cond, msg):
    if not cond:
        raise RuntimeError(msg)


def verify_sha256():
    manifest = ROOT / "SHA256SUMS.txt"
    require(manifest.exists(), "Missing SHA256SUMS.txt")
    entries = {}
    for line in manifest.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        digest, rel = line.split("  ", 1)
        entries[rel] = digest
    actual_files = sorted(
        p.relative_to(ROOT).as_posix()
        for p in ROOT.rglob("*")
        if p.is_file() and p.name != "SHA256SUMS.txt" and ".git" not in p.parts
    )
    require(
        set(actual_files) == set(entries.keys()),
        f"Manifest file mismatch: extra={len(set(actual_files)-set(entries))}, missing={len(set(entries)-set(actual_files))}",
    )
    for rel in actual_files:
        h = hashlib.sha256((ROOT / rel).read_bytes()).hexdigest()
        require(h == entries[rel], f"SHA-256 mismatch for {rel}")
    print(f"[PASS] 1/7 SHA256SUMS.txt verified ({len(actual_files)} files)")


def verify_js_syntax():
    js_files = sorted(
        p for p in ROOT.rglob("*") if p.is_file() and p.suffix in {".js", ".cjs"}
    )
    for p in js_files:
        res = subprocess.run(["node", "--check", str(p)], capture_output=True, text=True)
        require(res.returncode == 0, f"Syntax check failed for {p}: {res.stderr}")
    print(f"[PASS] 2/7 Node.js syntax check passed ({len(js_files)} JS/CJS files)")


def probe_k19_repaired(case):
    proof_dir = ROOT / "cover36/cover36-proof"
    src = (proof_dir / "code" / case["file"]).read_text(encoding="utf-8")
    declaration = "function filterX("
    prefix, inside = src.split(declaration, 1)
    row = "dims:[(cut?types.indexOf(z.m&P):0)"
    require(inside.count(row) == 1, f"row marker mismatch in {case['file']}")
    inside = inside.replace(row, "rawMask:z.m," + row)
    observe = "const ok=dfs(rest,sl,remainingExcess);"
    require(inside.count(observe) == 1, f"dfs marker mismatch in {case['file']}")
    inside = inside.replace(
        observe,
        observe
        + """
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
    }""",
    )
    needle = "const xFit=filterX(pKeep,sl,hasMate);"
    require(inside.count(needle) == 1, f"caller marker mismatch in {case['file']}")
    inside = inside.replace(
        needle,
        needle
        + """
    if(observed){
      console.log(JSON.stringify({...observed,retained:xFit.some(([x])=>String(x)===String(fixture.px))}));
      process.exit(0);
    }""",
    )
    ending = "return {p,q,s,tally,survivors"
    stop = inside.index("\n}", inside.index(ending)) + 2
    args = [case[k] for k in ("p", "q", "s", "at")] + [case["at"] + 1]
    if "function exhausted()" in src:
        args.append(4000000)
    script = (
        "const fixture="
        + json.dumps(case)
        + ";let observed=null;\n"
        + prefix
        + declaration
        + inside[:stop]
        + "\nsearch("
        + ",".join(map(str, args))
        + ');throw Error("fixture query never observed");'
    )
    run = subprocess.run(
        ["node", "-"], input=script, cwd=proof_dir, capture_output=True, text=True, check=True
    )
    out = json.loads(run.stdout)
    require(out["ok"] is True and out["retained"] is True, f"k=19 witness failed: {case['file']} {out}")


def verify_k19():
    proof_dir = ROOT / "cover36/cover36-proof"
    up = subprocess.run(
        ["node", "code/upper-witness-1.js"], cwd=proof_dir, capture_output=True, text=True, check=True
    )
    require("7140" in up.stdout, f"Unexpected k=19 upper witness output: {up.stdout}")
    for c in CASES_K19:
        probe_k19_repaired(c)
    print("[PASS] 3/7 k=19 upper witness (7,140 triples) + 4/4 repaired cache-regression witnesses")


def verify_k20():
    c38 = ROOT / "cover38"
    fk = subprocess.run(
        ["node", "check_certificates.cjs"], cwd=c38, capture_output=True, text=True, check=True
    )
    fk_data = json.loads(fk.stdout)
    require(
        fk_data.get("implementations") == 13 and fk_data.get("passed") == 78,
        f"Unexpected k=20 Farkas output: {fk.stdout}",
    )
    cli = subprocess.run(
        ["node", "cover38-proof/verify.js", "upper", "audit", "trace:4:7:1", "non:5:10"],
        cwd=c38,
        capture_output=True,
        text=True,
        check=True,
    )
    for tag in ("PASS upper", "PASS audit", "PASS trace:4:7:1", "PASS non:5:10"):
        require(tag in cli.stdout, f"Missing {tag} in k=20 CLI output")
    print("[PASS] 4/7 k=20 78 synthetic BigInt Farkas tests + upper/audit/trace/non spot checks")


def verify_k21():
    c40_proof = ROOT / "cover40/cover40-proof"
    cli = subprocess.run(
        ["node", "verify.js", "upper", "sat5"],
        cwd=c40_proof,
        capture_output=True,
        text=True,
        check=True,
    )
    require("Verified upper" in cli.stdout and "Verified sat5" in cli.stdout, f"Unexpected k=21 CLI output: {cli.stdout}")
    env = dict(os.environ, SCREEN_ONLY="1")
    inv = subprocess.run(
        ["node", "code/screen_cover_40_high_json.js", "7", "0"],
        cwd=c40_proof,
        env=env,
        capture_output=True,
        text=True,
        check=True,
    )
    lines = [l for l in inv.stdout.splitlines() if l.strip()]
    header = json.loads(lines[0])
    require(header.get("total") == 61 and header.get("profiles") == 59, f"Unexpected non:7:0 inventory: {header}")
    print("[PASS] 5/7 k=21 upper + sat5 + repaired non:7:0 inventory (61 patterns, 59 retained)")


def verify_k29_30():
    run = subprocess.run(
        ["node", str(ROOT / "k22-to-30/verify_cover_56_58.js")],
        capture_output=True,
        text=True,
        check=True,
    )
    require(run.returncode == 0, f"k=29..30 verifier failed: {run.stderr}")
    print("[PASS] 6/7 k=29..30 full live verifier (verify_cover_56_58.js)")


def verify_tcb_audit():
    audit = ROOT / "tcb_audit"

    def run(*args):
        result = subprocess.run(
            [sys.executable, "-B", "tiny_farkas_verifier.py", *args],
            cwd=audit, capture_output=True, text=True,
        )
        require(result.returncode == 0, f"TCB verifier failed: {result.stderr}")
        return [json.loads(line) for line in result.stdout.splitlines()]

    certificates = sorted(p.relative_to(audit).as_posix()
                          for p in (audit / "certificates").glob("*.json"))
    require(len(certificates) == 43, f"Expected 43 TCB certificates, got {len(certificates)}")
    results = run(*certificates)
    require([result["file"] for result in results] == certificates
            and all(result["weighted_b"] < 0 and result["minimum_weighted_column"] >= 0
                    for result in results), "TCB certificate verification mismatch")
    require(run("--partition", "partition_domains.json", "partition_manifest.json")
            == [{"domains": 17, "slices": 1290, "indices": 385572}],
            "TCB partition verification mismatch")
    require(run("--units", "replay_plan.json", "replay_receipts.json")
            == [{"matched_units": 6416}], "TCB unit receipt verification mismatch")
    tree, = run("--tree", "example_integer_tree.json")
    require(tree["certified_integer_leaves"] == 2, "TCB integer split-tree verification mismatch")
    print("[PASS] 7/7 TCB audit (43 certificates, 17 domains, 6,416 receipts, 2 integer leaves)")


def main():
    node_v = subprocess.check_output(["node", "--version"], text=True).strip()
    print(f"Running release smoke tests on Node.js {node_v}...")
    verify_sha256()
    verify_js_syntax()
    verify_k19()
    verify_k20()
    verify_k21()
    verify_k29_30()
    verify_tcb_audit()
    print("\nALL 7/7 RELEASE SMOKE TESTS PASSED.")


if __name__ == "__main__":
    main()
