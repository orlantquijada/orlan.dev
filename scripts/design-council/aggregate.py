# usage: python3 -I aggregate.py <repo_root> <project> <judges_dir> <commit_sha> <date> [round=0]
# Writes round N into apps/<project>/evals/design/baseline.json from judges_dir/<project>-<judge>.json
import json, sys, glob, os, statistics as st
root, project, jdir, sha, date = sys.argv[1:6]
RN = int(sys.argv[6]) if len(sys.argv) > 6 else 0
d = f"{root}/apps/{project}/evals/design"
CRIT = ["visual_hierarchy", "typography", "spacing_layout_rhythm", "color_contrast",
        "components_consistency", "polish_detail", "mobile_responsive", "originality_personality"]
JUDGES = {
    "opus": {"label": "Claude Opus 5.5", "provider": "claudeC", "model": "claude-opus-5-5", "options": {"effort": "high"}},
    "gpt": {"label": "GPT-6.2 Sol", "provider": "codex", "model": "gpt-6.2-sol", "options": {"reasoningEffort": "high"}},
    "gemini": {"label": "Gemini 4 Neon", "provider": "antigravity", "model": "gemini-4-neon", "options": {"thought_level": "high"}},
}
refs = json.load(open(f"{d}/references.json"))
scores = {}
for j in JUDGES:
    f = f"{jdir}/{project}-{j}.json"
    if os.path.exists(f):
        scores[j] = json.load(open(f))
def agg(vals):
    vals = [v for v in vals if isinstance(v, (int, float))]
    return {"mean": round(st.mean(vals), 2), "median": st.median(vals), "n": len(vals)} if vals else None
cons = {"subject": {c: agg([s["subject"]["scores"].get(c) for s in scores.values()]) for c in CRIT}}
cons["subject"]["overall"] = agg([s["subject"]["overall"] for s in scores.values()])
ref_keys = sorted({k for s in scores.values() for k in s["references"]})
cons["references"] = {}
for r in ref_keys:
    e = {c: agg([s["references"].get(r, {}).get("scores", {}).get(c) for s in scores.values()]) for c in CRIT}
    e["overall"] = agg([s["references"].get(r, {}).get("overall") for s in scores.values()])
    cons["references"][r] = e
rel = lambda p: os.path.relpath(p, d)
shots = {k: sorted(rel(p) for p in glob.glob(f"{d}/screenshots/{k}/*")) for k in ("boards", "subject", "refs")}
round0 = {
    "round": RN, "label": "baseline" if RN == 0 else f"round {RN}", "date": date, "commit_sha": sha,
    "subject_build": "local production build of this commit (light theme, animations disabled)",
    "brief": "judge-brief.md",
    "judges": [{"id": j, **JUDGES[j], "executed_model": scores.get(j, {}).get("executed_model", JUDGES[j]["model"]), "status": "scored" if j in scores else "no score"} for j in JUDGES],
    "scores": scores, "consensus": cons, "screenshots": shots,
}
out = {
    "project": project, "schema_version": 1,
    "method": {
        "name": "design council (hill climbing)",
        "source": "Theo, 'Agents Sucked At UI (Until Today)' (youtube xq0eB8vxeqk); github.com/t3dotgg/tstack/blob/main/skills/council/SKILL.md",
        "rules": ["3 read-only judges, one strong model per provider, high reasoning",
                  "subject judged side by side with reference screenshots; references scored for calibration",
                  "no target score is ever shown to judges",
                  "one full review pass = one round; append each round to `rounds`"],
        "viewports": {"desktop": [1440, 900], "mobile": [390, 844]},
    },
    "rubric": CRIT + ["overall"],
    "references": refs,
    "rounds": [round0],
}
path = f"{d}/baseline.json"
if os.path.exists(path):  # append/replace this round without dropping later rounds
    prev = json.load(open(path)); prev["rounds"] = [r for r in prev["rounds"] if r["round"] != RN] + [round0]
    prev["rounds"].sort(key=lambda r: r["round"]); out = prev
json.dump(out, open(path, "w"), indent=2)
print(json.dumps({"subject": {k: (v and v["mean"]) for k, v in cons["subject"].items()},
                  "refs": {r: e["overall"] and e["overall"]["mean"] for r, e in cons["references"].items()}}, indent=1))
