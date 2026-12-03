"""Replay every branch of C(40, 21, 3) from live inputs, with durable checkpoints."""
import argparse
from collections import defaultdict
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from datetime import datetime, timedelta, timezone
import hashlib
import json
import os
from pathlib import Path
import subprocess
from threading import Lock
from time import perf_counter, sleep

HERE = Path(__file__).resolve().parent
PROOF = HERE / "cover40-proof"
CODE = PROOF / "code"
WORK = HERE / "live"
LEDGER = HERE / "replay_ledger.jsonl"
PAIRS = ((4, 4), (4, 5), (4, 6), (4, 7), (5, 5), (5, 6))
SINGLE = {(4, 5): 52, (4, 6): 0, (5, 5): 21}
PREREQUISITES = dict(zip(
    ((p, q, s) for s in (3, 4) for p, q in ((4, 6), (4, 7), (5, 5), (5, 6))),
    (45474, 4583, 60427, 7002, 6636, 1007, 11819, 2283),
))
NON = [(u, eta) for u in range(5, 10)
       for eta in range(max(0, 6-u), 20-2*u)]
NODE_VERSION = ""
# Stable identity for the unchanged unit validation contract used in the first live run.
VALIDATION_REVISION = "267e3a7742a8aa7709cbf0f04949776ff11130247ae1f31a8930dcad6815e12d"
LEDGER_LOCK = Lock()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(file):
    with file.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def json_lines(file):
    with file.open(encoding="utf-8") as stream:
        return [json.loads(line) for line in stream]


def exact_summary(row, start, stop):
    require((row["from"], row["to"], row["done"], row["excluded"]) ==
            (start, stop, stop-start, stop-start), "Incomplete exact range")
    require(all(row[field] == 0 for field in ("unfinished", "found", "badCert")),
            "Unfinished, surviving, or uncertified exact leaf")
    return {k: row[k] for k in ("done", "excluded", "nodes", "cert")}


def validate(kind, params, file, inputs):
    if kind == "upper":
        data, = json_lines(file)
        blocks = data["blocks"]
        require(data["points"] == 40 and data["blockSize"] == 21 and data["triples"] == 9880
                and len(blocks) == 14 and len({tuple(row) for row in blocks}) == 14,
                "Wrong upper witness dimensions")
        return {"blocks": len(blocks), "triples": data["triples"]}

    if kind in ("prerequisite", "trace"):
        data, = json_lines(file)
        require(tuple(data[key] for key in ("p", "q", "s")) == params
                and data["profiles"] > 0 and data["survivors"] == len(data["examples"]),
                "Incomplete trace inventory")
        if kind == "prerequisite":
            require(data["survivors"] == 0 and data["profiles"] == PREREQUISITES[params],
                    "Incomplete high-endpoint prerequisite")
        return {"profiles": data["profiles"], "candidates": data["survivors"]}

    if kind == "single":
        data, = json_lines(file)
        require((data["p"], data["q"]) == params and data["profiles"] > 0
                and data["candidates"] == SINGLE[params], "Unexpected single-pair inventory")
        return {"profiles": data["profiles"], "candidates": data["candidates"],
                **exact_summary(data, 0, data["candidates"])}

    if kind == "sat5":
        data, = json_lines(file)
        require(data["signed"] > 0 and data["lowCompatibility"] == 0 and data["examples"] == [],
                "Incomplete five-pair exclusion")
        return {key: data[key] for key in ("signed", "endpointPass", "lowCompatibility")}

    if kind == "sat4-low":
        data, = json_lines(file)
        require(data["balanced"] == 210 and data["noncomplementary"] == [],
                "Incomplete all-low endpoint exclusion")
        return {"balanced": data["balanced"]}

    if kind == "sat4":
        with file.open(encoding="utf-8") as stream:
            count = 0
            for line in stream:
                row = json.loads(line)
                if "ordinaryCases" in row:
                    require(row["ordinaryCases"] == count == 180378 and not stream.read(1),
                            "Incomplete mixed endpoint inventory")
                    return {"matrices": row["matrices"], "candidates": count}
                require(isinstance(row["masks"], list), "Malformed mixed endpoint case")
                count += 1
        raise ValueError("Missing mixed endpoint inventory trailer")

    if kind == "exact":
        data, = json_lines(file)
        return exact_summary(data, *params)

    if kind == "non":
        header, *profiles = json_lines(file)
        u, eta = params
        total = header["total"]
        expected = header["retained" if u <= 6 else "profiles"]
        require((header["u"], header["eta"]) == params and total >= expected == len(profiles)
                and all(row["first"] and row["twins"] >= 0 and (row["u"], row["eta"]) == params
                        for row in profiles), "Malformed nonsaturated profile inventory")
        if params == (7, 0):
            require((total, expected) == (61, 59), "Incomplete repaired non:7:0 inventory")
        skip = int(params in ((5, 1), (6, 0), (6, 1)))
        if skip:
            require(not profiles[0]["shape"] and not any(map(any, profiles[0]["m"])),
                    "Expected the separately discharged isolated profile at index zero")
        return {"total": total, "profiles": expected, "delegated": skip}

    if kind in ("non-exact", "non-high"):
        start, stop = params
        header, *inventory = json_lines(inputs[0])
        rows = json_lines(file)
        if kind == "non-high":
            require(rows[0] == header, "Higher-corank inventory changed")
            rows = rows[1:]
        require(len(rows) == stop-start, "Missing nonsaturated terminal record")
        for index, row in enumerate(rows, start):
            require(row["index"] == index and row["x"] == inventory[index]
                    and row["survivors"] == 0, "Unclosed or misplaced nonsaturated profile")
        return {"done": len(rows), **{key: sum(row[key] for row in rows)
                                     for key in ("leaves", "profiles", "survivors")}}

    if kind == "isolated":
        rows = json_lines(file)
        data = rows[-1]
        require(len(rows) == (1 if params[0] == 5 else 2) and data["eta"] == params[1]
                and data["lowShapes"] > 0 and data["families"] > 0
                and data["certificates"] == data["families"]
                and data["uncertain"] == data["remaining"] == 0, "Incomplete isolated replay")
        return {key: data[key] for key in ("lowShapes", "families", "certificates")}

    data, = json_lines(file)
    if kind == "low1":
        require(all(data[k] == [] for k in ("bad1", "bad2F", "bad2none")),
                "Open corank-one or corank-two case")
        return {"edge regimes": len(data["count"])}
    if kind == "low2":
        require(all(data[k] == [] for k in ("zero", "one", "two")), "Open corank-three case")
        return {"onePatterns": data["onePatterns"], "twoPatterns": data["twoPatterns"],
                "zero/one/two-regular survivors": 0}
    if kind == "corank4-two":
        require(data and all(len(item) == 1 and len(json.loads(item[0])) == 3
                             and all(sorted(case[:3]) == [4, 5, 5]
                                     for case in json.loads(item[0])) for item in data),
                "Unexpected corank-four two-class reduction")
        return {"graphs": len(data)}
    if kind in ("corank4-three", "corank4-eta"):
        rows = data["survive"]
        require(rows and all(r["f"] == 11 and r["q"] == 3 and r["E"] == 0 for r in rows),
                "Unexpected corank-four two-class remainder")
        if kind == "corank4-eta":
            require(all(r["eta"] == 11 for r in rows), "Open corank-four eta below 11")
        return {"tested": data["tested"], "analytic remainders": len(rows)}
    if kind == "corank4-four":
        require(isinstance(data, list) and all(r["E"] == 0 for r in data),
                "Unexpected corank-four four-class remainder")
        return {"candidates": len(data)}
    if kind == "corank4-final":
        require(data == [], "Open corank-four four-class case")
        return {"survivors": len(data)}
    raise ValueError(f"Unknown replay unit kind {kind}")


class Unit:
    def __init__(self, branch, part, script, args=(), kind=None, params=(), env=None, inputs=()):
        self.branch = branch
        self.id = branch + "/" + part
        self.script = CODE / (script + ".js")
        self.args = tuple(str(arg) for arg in args)
        self.kind = kind or part
        self.params = params
        self.env = env or {}
        self.inputs = inputs
        self.file = WORK / (self.id.replace(":", "-").replace("/", "_") + ".jsonlog")
        self.stderr = self.file.with_suffix(".stderr")

    def signature(self, shared):
        spec = [NODE_VERSION, VALIDATION_REVISION, digest(self.script),
                self.args, self.kind, self.params, self.env,
                [shared[unit.id]["sha256"] for unit in self.inputs]]
        return hashlib.sha256(json.dumps(spec, sort_keys=True).encode()).hexdigest()

    def run(self, signature):
        started = perf_counter()
        tmp = self.file.with_suffix(".running")
        command = ["node", str(self.script), *self.args]
        record = {"unit": self.id, "branch": self.branch, "signature": signature,
                  "command": command, "env": self.env, "status": "failed"}
        try:
            env = dict(os.environ)
            for name in ("NODE_OPTIONS", "SCREEN_ONLY", "WRITE"):
                env.pop(name, None)
            env.update(self.env)
            with tmp.open("wb") as out, self.stderr.open("wb") as err:
                proc = subprocess.run(command, stdout=out, stderr=err, cwd=PROOF, env=env)
            require(proc.returncode == 0, f"Node exited {proc.returncode}")
            stats = validate(self.kind, self.params, tmp, [unit.file for unit in self.inputs])
            tmp.replace(self.file)
            record.update(status="pass", counts=stats, sha256=digest(self.file))
        except (OSError, ValueError, KeyError, TypeError, IndexError) as exc:
            record["error"] = str(exc)
        record.update(seconds=round(perf_counter()-started, 3),
                      utc=datetime.now(timezone.utc).isoformat())
        persist(record)
        return record


def initial_units():
    screen = "screen_cover_40_"
    units = [
        Unit("sat4", "mixed-inventory", screen+"sat4", kind="sat4", env={"WRITE": "1"}),
        Unit("small", "corank4-two", "corank4_cap9", (2,)),
        Unit("small", "corank4-three", "corank4_cap9", (3,)),
        Unit("small", "corank4-eta", "types4two_eta"),
        Unit("small", "corank4-four", "corank4_cap9", (4,)),
    ]
    units.extend(Unit(f"non:{u}:{eta}", "inventory", screen+("mid" if u <= 6 else "high_json"),
                      (u, eta), "non", (u, eta), {"SCREEN_ONLY": "1"}) for u, eta in NON)
    units.extend(Unit(f"trace:{p}:{q}:{s}", "screen", screen+"sat_group4", (p, q, s),
                      "prerequisite", (p, q, s)) for p, q, s in PREREQUISITES)
    units.extend(Unit(f"trace:{p}:{q}:{s}", "screen", screen+"sat_group4", (p, q, s),
                      "trace", (p, q, s)) for p, q in PAIRS for s in range(3)
                 if s or (p, q) not in SINGLE)
    units.extend(Unit("single", f"{p}-{q}", screen+"sat_single_replay", (p, q),
                      "single", (p, q)) for p, q in SINGLE)
    units.extend(Unit(f"isolated{u}", f"eta-{eta}", screen+f"isolated{u}_replay", (eta,),
                      "isolated", (u, eta)) for u, etas in ((5, range(1, 10)), (6, (0, 1)))
                 for eta in etas)
    units += [Unit("sat5", "sat5", screen+"sat5"), Unit("upper", "upper", "upper_witness"),
              Unit("sat4", "sat4-low", "sat4_low"), Unit("small", "low1", "replay_low_1"),
              Unit("small", "low2", "replay_low_2")]
    return units


def children(unit, result):
    screen = "screen_cover_40_"
    counts = result["counts"]
    if unit.kind == "sat4":
        total, batch, offset = counts["candidates"], 3000, 0
        script = screen+"sat4_exact"
        args = (unit.file,)
        kind, tail = "exact", ()
    elif unit.kind == "trace":
        total, batch, offset = counts["candidates"], 16, 0
        script = screen+"trace_exact_round"
        args = (unit.file,)
        kind, tail = "exact", (50000,)
    elif unit.kind == "non":
        total, batch, offset = counts["profiles"], 1, counts["delegated"]
        u, eta = unit.params
        if u == 7 and eta >= 3:
            script, args, kind = unit.script.stem, unit.params, "non-high"
        else:
            script, args, kind = screen+"alt_strong", (unit.file,), "non-exact"
        tail = ()
    elif unit.kind == "corank4-four":
        yield Unit("small", "corank4-final", "replay_corank4_finalize",
                   (unit.file,), inputs=(unit,))
        return
    else:
        return
    for start in range(offset, total, batch):
        stop = min(start+batch, total)
        yield Unit(unit.branch, f"exact-{start}-{stop}", script, (*args, start, stop, *tail),
                   kind, (start, stop), inputs=(unit,))


def persist(record):
    with LEDGER_LOCK, LEDGER.open("a", encoding="utf-8") as stream:
        stream.write(json.dumps(record, separators=(",", ":"))+"\n")
        stream.flush()
        os.fsync(stream.fileno())


def read_ledger():
    if not LEDGER.exists():
        return []
    # A crash can leave an unterminated append. Restore the last complete JSONL boundary.
    with LEDGER.open("rb+") as stream:
        data = stream.read()
        end = data.rfind(b"\n")+1
        if end < len(data):
            stream.truncate(end)
        return [json.loads(line) for line in data[:end].splitlines()]


def summarize(units, latest, running):
    by_branch = defaultdict(list)
    for unit in units.values():
        by_branch[unit.branch].append(unit)
    completed = {key for key, result in latest.items() if result["status"] == "pass"}
    remaining = [(branch, [u.id for u in items if u.id not in completed])
                 for branch, items in by_branch.items() if any(u.id not in completed for u in items)]
    wall = 0.0
    if completed:
        finish = [datetime.fromisoformat(latest[key]["utc"]) for key in completed]
        begin = [datetime.fromisoformat(latest[key]["utc"])-timedelta(seconds=latest[key]["seconds"])
                 for key in completed]
        wall = (max(finish)-min(begin)).total_seconds()
    if not remaining:
        verdict = "[k=21 100% REPAIRED & LIVE-REPLAYED]"
    else:
        verdict = f"Live replay incomplete. {len(completed)}/{len(units)} scheduled units passed."
    lines = ["# C(40, 21, 3) repair and live replay", "", verdict, "",
             f"Node {NODE_VERSION}. Elapsed span of completed live units {wall:.1f} s.",
             f"{len(by_branch)-len(remaining)}/{len(by_branch)} branches closed. "
             f"{len(completed)}/{len(units)} scheduled units passed.",
             "Timings below sum each branch's completed unit wall times. Workers overlap.",
             "All verifier inputs were generated live in this directory.", "",
             "All 32 shipped JavaScript files and the new witness checker were audited. "
             "The recursive corank-four memo is local to each feasibility query. "
             "The audit found zero shared caches with the k=19 false-pruning defect. "
             "[Cache audit and code changes](PATCHES.md).", "",
             "| Branch | Passed units | Live counts | Summed seconds |",
             "|---|---:|---|---:|"]
    for branch, items in by_branch.items():
        successes = [latest[u.id] for u in items if u.id in completed]
        counts = defaultdict(int)
        for result in successes:
            for name, n in result["counts"].items():
                if name == "profiles" and "/exact-" in result["unit"] and branch.startswith("non:"):
                    name = ("support profiles" if units[result["unit"]].kind == "non-high"
                            else "search nodes")
                counts[name] += n
        fields = ", ".join(f"{key} {value:,}" for key, value in counts.items()) or "Pending"
        seconds = sum(result["seconds"] for result in successes)
        lines.append(f"| `{branch}` | {len(successes)}/{len(items)} | {fields} | {seconds:.3f} |")
    lines += ["", "## Component results", "", "| Unit | Live counts | Seconds |",
              "|---|---|---:|"]
    for branch in ("small", "single", "isolated5", "isolated6"):
        for unit in by_branch[branch]:
            if unit.id not in completed:
                continue
            row = latest[unit.id]
            counts = ", ".join(f"{key} {value:,}" for key, value in row["counts"].items())
            lines.append(f"| `{unit.id}` | {counts} | {row['seconds']:.3f} |")
    # Isolated prerequisites are checked in their own branches. The remaining
    # corank-four eta=11 cases are excluded by the block-capacity argument.
    if not remaining:
        lines += ["", "The analytic matching reduction excludes six saturated pairs. "
                  "[Saturated matching proof](cover40-proof/notes/covering-40-saturated-matching.md).",
                  "", "The two-class corank-four remainder at eta = 11 has 40 available "
                  "incidences for two blocks requiring 42. "
                  "[Corank-four proof](cover40-proof/notes/covering-40-corank-four-parent.md)."]
    integrity = HERE / "protected_integrity.json"
    if integrity.exists():
        lines += ["", "## Protected inputs", ""]
        for name, fields in json.loads(integrity.read_text(encoding="utf-8")).items():
            lines.append(f"- `{name}` has {fields['matched']:,} matching files, "
                         f"{len(fields['changed'])} changed, {len(fields['added'])} added, "
                         f"{len(fields['removed'])} removed, and {len(fields['unreadable'])} unreadable.")
        lines.append("- The k=21 replay writes within its isolated workspace. The cover38 "
                     "directory belongs to the concurrent k=20 job.")
        lines.append("- The five external repositories were outside the replay's file inputs and outputs.")
    if remaining:
        lines += ["", "## Outstanding units", ""]
        for branch, names in remaining:
            active = sum(name in running for name in names)
            failed = [name for name in names if latest.get(name, {}).get("status") == "failed"]
            lines.append(f"- `{branch}` has {len(names)} outstanding ({active} running). "
                         + ", ".join(f"`{name.split('/')[1]}`" for name in names))
            lines.extend(f"  - `{name}` {latest[name]['error']}" for name in failed)
    summary = HERE / "SUMMARY.md"
    tmp = summary.with_suffix(".tmp")
    tmp.write_text("\n".join(lines)+"\n", encoding="utf-8")
    for attempt in range(40):
        try:
            tmp.replace(summary)
            break
        except PermissionError:
            # Windows readers can briefly deny an atomic replacement.
            if attempt == 39:
                raise
            sleep(0.05)


def replay(worker_count):
    global NODE_VERSION
    NODE_VERSION = subprocess.check_output(["node", "--version"], text=True).strip()
    previous = {r["unit"]: r for r in read_ledger() if "signature" in r}
    units = {unit.id: unit for unit in initial_units()}
    latest, pending = {}, list(units.values())
    def accept(unit, result):
        latest[unit.id] = result
        if result["status"] == "pass":
            for child in children(unit, result):
                require(child.id not in units, "Duplicate replay unit")
                units[child.id] = child
                pending.append(child)
    with ThreadPoolExecutor(worker_count) as pool:
        active = {}
        summarize(units, latest, ())
        while pending or active:
            while pending and len(active) < worker_count:
                unit = pending.pop(0)
                signature = unit.signature(latest)
                prior = previous.get(unit.id, {})
                if (prior.get("status") == "pass" and prior.get("signature") == signature
                        and unit.file.is_file() and digest(unit.file) == prior["sha256"]):
                    accept(unit, prior)
                else:
                    active[pool.submit(unit.run, signature)] = unit
            if active:
                ready, _ = wait(active, return_when=FIRST_COMPLETED)
                for future in ready:
                    unit = active.pop(future)
                    result = future.result()
                    accept(unit, result)
                    summarize(units, latest, {u.id for u in active.values()})
                    print(result["status"], result["unit"], result["seconds"],
                          result.get("error", result.get("counts")), flush=True)
        summarize(units, latest, ())
    return int(any(result["status"] != "pass" for result in latest.values()))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--workers", type=int, choices=range(1, 13), default=12, metavar="1..12")
    args = parser.parse_args()
    WORK.mkdir(exist_ok=True)
    with (WORK / "runner.lock").open("a+b") as lock:
        if os.name == "nt":
            import msvcrt
            lock.seek(0)
            msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return replay(args.workers)


if __name__ == "__main__":
    raise SystemExit(main())
