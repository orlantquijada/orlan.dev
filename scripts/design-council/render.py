# usage: python3 -I render.py <repo_root> <project> <synthesis.json>
# Merges synthesis into round 0 of baseline.json, then writes README.md from it.
# ponytail: renders round 0 only; add a round column to the tables when round 1 lands.
import json, sys
root, project, synf = sys.argv[1:]
d = f"{root}/apps/{project}/evals/design"
data = json.load(open(f"{d}/baseline.json"))
r0 = next(r for r in data["rounds"] if r["round"] == 0)
r0["synthesis"] = json.load(open(synf))
json.dump(data, open(f"{d}/baseline.json", "w"), indent=2)
CRIT = data["rubric"][:-1]
J = [j for j in r0["judges"] if j["status"] == "scored"]
S, C = r0["scores"], r0["consensus"]
lab = lambda c: c.replace("_", " ")
f1 = lambda x: "—" if x is None else f"{x:.1f}"
syn = r0["synthesis"]

def subject_rows():
    rows = []
    for c in CRIT + ["overall"]:
        vals = [S[j["id"]]["subject"]["overall"] if c == "overall" else S[j["id"]]["subject"]["scores"][c] for j in J]
        rows.append([lab(c)] + [f1(v) for v in vals] + [f1(C["subject"][c]["mean"]), f1(C["subject"][c]["median"])])
    return rows
def ref_rows():
    names = {k: k for k in C["references"]}
    rows = []
    for k, e in sorted(C["references"].items(), key=lambda kv: -kv[1]["overall"]["mean"]):
        rows.append([k] + [f1(S[j["id"]]["references"].get(k, {}).get("overall")) for j in J] + [f1(e["overall"]["mean"])])
    rows.append(["**subject**"] + [f1(S[j["id"]]["subject"]["overall"]) for j in J] + [f1(C["subject"]["overall"]["mean"])])
    return rows
def md_table(head, rows):
    return "\n".join(["| " + " | ".join(head) + " |", "|" + "---|" * len(head)] + ["| " + " | ".join(r) + " |" for r in rows])
jl = [j["label"] for j in J]
council = md_table(["Delegate", "Round 0"], [[f'{j["label"]} (`{j["provider"]}` / `{j["model"]}`)', f1(S[j["id"]]["subject"]["overall"])] for j in J] + [["**Consensus (mean)**", f'**{f1(C["subject"]["overall"]["mean"])}**']])
md = f"""# Design council: {project}

Round 0 is the baseline. It scores the local production build at `{r0['commit_sha']}` on {r0['date']}. No design changes were made.
Method: three read-only judges, one per provider, at high reasoning. Each judge scores the subject side by side with excellent references, and scores the references too for calibration. The judges never saw a target score. The full data is in [`baseline.json`](baseline.json), and the frozen brief is in [`judge-brief.md`](judge-brief.md). The comparison boards the judges scored aren't committed. They're in [this PR comment]({r0['screenshots'].get('boards_url', '')}).

## Council

{council}

## Subject scores (1-10)

{md_table(["Criterion"] + jl + ["Mean", "Median"], subject_rows())}

## References (overall)

{md_table(["Reference"] + jl + ["Mean"], ref_rows())}

## Consensus weaknesses (ranked)

""" + "\n".join(f"{i}. **{w['issue']}** ({w['where']}; {w['agree']} judges)" + (f"\n   - Caveat: {w['caveat']}" if w.get("caveat") else "") for i, w in enumerate(syn["consensus_weaknesses"], 1)) + """

## Top 5 fixes to climb next

""" + "\n".join(f"{i}. {f}" for i, f in enumerate(syn["top_fixes"], 1)) + """

## Disagreements and backlog

""" + "\n".join(f"- {x}" for x in syn["disagreements"]) + """

## Capture caveats

""" + "\n".join(f"- {x}" for x in syn["capture_caveats"]) + f"""

## Running the next round

1. Ship one scoped fix, or a small batch from the top fixes. Don't chase points with nits.
2. Build locally and serve the production builds (portfolio-v2: `astro preview --port 4401`; daily: `next start -p 4402`). Recapture with `node scripts/design-council/capture.mjs <repo> <outdir>`, into a local, uncommitted `<shots>/subject/` folder. Recapture the references from `references.json` into `<shots>/refs/`, or reuse the round 0 set if you still have it. Rebuild the boards into `<shots>/boards/` with `scripts/design-council/boards.py`, using the same tiles as round 0. Post the boards as a PR comment and record its URL as `screenshots.boards_url` for the round.
3. Run the same three judges (Claude Opus 5.5 on `claudeC`, `gpt-6.2-sol` on `codex` at high reasoning, and `gemini-4-neon` on `antigravity` at `thought_level` high) on the unchanged `judge-brief.md`. They stay read-only and are never told a target score or previous scores. Check `git diff` afterwards.
4. Save each judge's JSON as `<project>-<opus|gpt|gemini>.json`, then run `python3 -I scripts/design-council/aggregate.py <repo> <project> <judges_dir> <sha> <date> <N>`. It appends round N to `rounds` in `baseline.json`. Add a column to the council table, then run `biome format --write evals` in the app, because Biome lints these generated files.
"""
open(f"{d}/README.md", "w").write(md)

print("wrote", d)
