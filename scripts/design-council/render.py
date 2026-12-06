# usage: python3 -I render.py <repo_root> <project> <synthesis.json>
# Merges synthesis into round 0 of baseline.json, then writes README.md and report.html from it.
# ponytail: renders round 0 only; add a round column to the tables when round 1 lands.
import json, sys, html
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
Method: three read-only judges, one per provider, at high reasoning. Each judge scores the subject side by side with excellent references, and scores the references too for calibration. The judges never saw a target score. The full data is in [`baseline.json`](baseline.json), the frozen brief is in [`judge-brief.md`](judge-brief.md), and the visual report is [`report.html`](report.html).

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
2. Build locally and serve the production builds (portfolio-v2: `astro preview --port 4401`; daily: `next start -p 4402`). Recapture with `node scripts/design-council/capture.mjs <repo> <outdir>`, then convert into `screenshots/subject/` as `<page>-<viewport>-full.webp`. Rebuild the boards with `scripts/design-council/boards.py`, using the same tiles as round 0 (see the board names). Keep `screenshots/refs/` unchanged so the calibration stays comparable.
3. Run the same three judges (Claude Opus 5.5 on `claudeC`, `gpt-6.2-sol` on `codex` at high reasoning, and `gemini-4-neon` on `antigravity` at `thought_level` high) on the unchanged `judge-brief.md`. They stay read-only and are never told a target score or previous scores. Check `git diff` afterwards.
4. Save each judge's JSON as `<project>-<opus|gpt|gemini>.json`, then run `python3 -I scripts/design-council/aggregate.py <repo> <project> <judges_dir> <sha> <date> <N>`. It appends round N to `rounds` in `baseline.json`. Add a column to the council table.
"""
open(f"{d}/README.md", "w").write(md)

# report.html
e = html.escape
def htable(head, rows, hl_last=False):
    h = "".join(f"<th>{e(x)}</th>" for x in head)
    b = "".join("<tr>" + "".join(f"<td>{e(str(c)).replace('**','')}</td>" for c in r) + "</tr>" for r in rows)
    return f"<table><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>"
boards = "".join(f'<figure><img src="{e(b)}" loading="lazy" alt="{e(b)}"><figcaption>{e(b.split("/")[-1])}</figcaption></figure>' for b in r0["screenshots"]["boards"])
lis = lambda xs: "".join(f"<li>{e(x)}</li>" for x in xs)
weak = "".join(f"<li><b>{e(w['issue'])}</b> <span class=m>{e(w['where'])} · {e(w['agree'])}</span>" + (f"<div class=cav>Caveat: {e(w['caveat'])}</div>" if w.get('caveat') else "") + "</li>" for w in syn["consensus_weaknesses"])
bars = "".join(f"<div class=bar><span>{e(lab(c))}</span><i style='width:{C['subject'][c]['mean']*10}%'></i><b>{f1(C['subject'][c]['mean'])}</b></div>" for c in CRIT)
page = f"""<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Design Council {e(project)}</title>
<style>
:root{{--bg:#fafaf9;--fg:#1c1917;--mut:#78716c;--line:#e7e5e4;--acc:#2563eb;--card:#fff}}
@media (prefers-color-scheme:dark){{:root{{--bg:#0c0a09;--fg:#e7e5e4;--mut:#a8a29e;--line:#292524;--acc:#60a5fa;--card:#1c1917}}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--fg);font:15px/1.55 ui-sans-serif,system-ui,sans-serif}}
main{{max-width:1100px;margin:auto;padding:32px 16px 80px}}h1{{font-size:28px;margin:0 0 4px}}h2{{font-size:18px;margin:36px 0 12px}}
.m{{color:var(--mut);font-size:13px}}.big{{font-size:56px;font-weight:700;line-height:1}}.grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}}
.card{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px}}
table{{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;background:var(--card)}}th,td{{border-bottom:1px solid var(--line);padding:6px 10px;text-align:left}}th{{font-size:12px;color:var(--mut);font-weight:600}}
.wrap{{overflow-x:auto}}.bar{{display:grid;grid-template-columns:180px 1fr 40px;align-items:center;gap:8px;margin:4px 0}}.bar i{{display:block;height:10px;background:var(--acc);border-radius:5px}}.bar span{{font-size:13px}}
.cav{{color:var(--mut);font-size:13px;margin-top:2px}}li{{margin:6px 0}}figure{{margin:0 0 16px}}img{{width:100%;border:1px solid var(--line);border-radius:8px}}figcaption{{font-size:12px;color:var(--mut)}}
</style></head><body><main>
<h1>Design council: {e(project)}</h1><div class=m>Round 0 (baseline) · {e(r0['date'])} · commit {e(r0['commit_sha'])} · read-only judges · no target score shown to judges</div>
<h2>Council</h2><div class=grid>""" + "".join(f"<div class=card><div class=m>{e(j['label'])}<br>{e(j['provider'])} / {e(j.get('executed_model') or j['model'])}</div><div class=big>{f1(S[j['id']]['subject']['overall'])}</div></div>" for j in J) + f"""<div class=card><div class=m>Consensus mean<br>median {f1(C['subject']['overall']['median'])}</div><div class=big>{f1(C['subject']['overall']['mean'])}</div></div></div>
<h2>Consensus by criterion</h2><div class=card>{bars}</div>
<h2>Subject scores</h2><div class=wrap>{htable(["Criterion"] + jl + ["Mean", "Median"], subject_rows())}</div>
<h2>References (overall)</h2><div class=wrap>{htable(["Reference"] + jl + ["Mean"], ref_rows())}</div>
<h2>Consensus weaknesses</h2><ol>{weak}</ol>
<h2>Top fixes</h2><ol>{lis(syn['top_fixes'])}</ol>
<h2>Disagreements and backlog</h2><ul>{lis(syn['disagreements'])}</ul>
<h2>Capture caveats</h2><ul>{lis(syn['capture_caveats'])}</ul>
<h2>Comparison boards</h2>{boards}
</main></body></html>"""
open(f"{d}/report.html", "w").write(page)
print("wrote", d)
