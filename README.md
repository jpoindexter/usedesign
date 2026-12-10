# usedesign

`/usedesign` — one command that routes across **all** your installed design skills and picks the best 2–5 for the task at hand.

You have ~85 design skills spread across five families (cross-cutting, `dec-*`, `ios-*`, `flow-*`, `wireframe-*`). Loading the right ones by hand is the bottleneck. `usedesign` reads your task, narrows the field, and loads only what's load-bearing.

## What it does

```
/usedesign audit this iOS chart screen for accessibility
  → Skills matched (3): ios-charts-and-data-visualization, ios-accessibility, data-visualization
```

It's a **router skill**, not a new design system. It carries a generated catalog of your design skills + a routing table (task signal → which skills), and defers to your existing family dispatchers (`/ios`, `/design`, `/dec`, `/userflow`, `/wireframe`) when a task sits entirely in one family. When customer, outcome, evidence, metrics, or AI fit are unresolved, it invokes [`/pm`](https://github.com/jpoindexter/product-management-skills) before the design cluster. Use `/usedesign` when the task **spans families**.

## Install

```bash
git clone https://github.com/jpoindexter/usedesign.git
cd usedesign
./install.sh
```

`install.sh`:
1. Symlinks `skills/usedesign` into `~/.claude/skills` **and** `~/.codex/skills` (Claude + Codex).
2. Refreshes a user-local catalog from Claude, Codex (including a custom `CODEX_HOME`), and `~/.agents/skills`. Existing unrelated skill paths are preserved.

In a fresh session, type `$usedesign` in Codex or `/usedesign` in Claude Code, then describe your task.

## How routing works

1. Read the task → extract **surface** (iOS / web / data / marketing / wireframe) and **activity** (build / audit / polish / flow / copy / design-system).
2. Consult the user-local catalog, with the [bundled catalog](skills/usedesign/catalog.md) as a fallback.
3. Match against the routing heuristics in [the SKILL](skills/usedesign/SKILL.md), shortlist, **cap at 5**, load, apply.

Full logic lives in [`skills/usedesign/SKILL.md`](skills/usedesign/SKILL.md).

## The catalog

`catalog.md` / `catalog.json` are generated from your installed skills by `scripts/build-catalog.mjs`. A skill counts as **design** if its folder starts with a design-family prefix (`ios` / `dec` / `flow-` / `wireframe`) or is in the curated cross-cutting set. Reasoning/critique families (`blind-*`, `si-*`, `nd-*`, `vd-*`) are intentionally excluded.

Added new design skills since install? Regenerate:

```bash
node scripts/build-catalog.mjs            # refresh the user cache
node scripts/build-catalog.mjs <skills-directory> <output-directory>
```

The default output is `$XDG_CACHE_HOME/usedesign` or `~/.cache/usedesign`. Both files stay outside the source checkout. The index lists each skill name once. The active host determines which copy is available. To run the isolated installer and discovery checks, use `bash tests/install.sh`.

## Layout

```
usedesign/
├── README.md · LICENSE · install.sh · .gitignore
├── scripts/build-catalog.mjs        # regenerates the catalog
└── skills/usedesign/
    ├── SKILL.md                     # the router → /usedesign
    ├── catalog.md                   # generated design-skill index (human)
    └── catalog.json                 # generated design-skill index (machine)
```

## License

MIT — see [LICENSE](LICENSE).
