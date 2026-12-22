---
name: usedesign
description: "Use when the user invokes $usedesign or /usedesign, or hands over any design/UI task (screen, component, layout, color, type, motion, flow, chart, wireframe, audit, polish, copy, case study) and it's unclear which design skills to load — a router over ALL installed design skills that reads the task and picks the best 2-5 to apply."
---

# usedesign — design skill router

One entry point over every installed design skill. Read the task, narrow the available skills down to the best **2–5**, load them, apply them. Don't design from memory — the picked skills carry the concrete specs.

Skip catalog advertisements that require installing a separate bundle to get any instructions. Use the current project’s tokens, components, platforms and verification commands. Treat examples as illustrations. Never import another product’s branding, paths or layout rules by default.

## How to route (do this in order)

1. **Read the task.** Extract two signals:
   - **Surface** — native iOS? web/cross-platform? data/charts? marketing page? wireframe/sketch?
   - **Activity** — build, audit/critique, polish, wireframe, flow-design, write copy, design-system.
2. **Consult the local catalog** at `${XDG_CACHE_HOME:-~/.cache}/usedesign/catalog.md` when available. Otherwise start with the [bundled catalog](catalog.md). Confirm candidates against the current host’s enabled inventory.
3. **Match with the heuristics below** → a shortlist. Prefer **leaf** skills over dispatchers.
4. **Cap at 5.** If the task is squarely one family, defer to that family's dispatcher instead of hand-picking (see "Defer" below).
5. **Announce + load.** State `Skills matched (N): …`, load each (see "Loading"), then apply. End with `Skills applied: …`.

## Routing heuristics (task signal → where to look)

For substantial screen design, redesign, agent workspaces, generic-looking results or a rendered critique, select [`design-director`](https://github.com/jpoindexter/design-director) when enabled, before deferring to a family. Count it and its companions toward the cap. If `use` already selected it, continue that workflow once. For reference-led demos open its `references/demo-review.md`. For small corrections preserve the current direction and compare the affected region. For audits respect read-only scope.

For visual taste, use the director’s `references/taste.md` when available. Choose one enabled Taste guide for the surface, such as `taste-skill:design-taste-frontend` for public sites, and use `anti-slop-design-law` for critique when available. If the director is absent, use the relevant specialists below.

| Task signal | Prioritize |
|---|---|
| Native iOS / SwiftUI / iPhone screen | `ios26-hig-patterns` + the specific `ios-*` (typography, color-and-materials, components, layout-and-grid) |
| Web / cross-platform screen or component | `layout-and-composition`, `components-and-states`, `color-and-elevation`, `grid-and-spacing` |
| Product definition is unresolved (customer, outcome, evidence, metrics, AI fit) | `pm` first, then the matching design skills |
| Component inventory, consolidation or migration | `atomic-design-system`, `design-guide` |
| Typography / fonts / reading | `type` or the matching typography specialist |
| Rendered UI or design regression | `visual-qa`, `design-review` when its browser tooling is available |
| Design system / tokens | `design-tokens`, `dec-design-system-depth`, `color-and-elevation`, `components-and-states` |
| Charts / dashboard / data graphic | `data-visualization`, `tufte` (+ `ios-charts-and-data-visualization` on iOS) |
| Motion / animation / transition | `interaction-and-motion`, `app-motion-and-animation`, `dec-motion-animation` (+ `ios-motion-and-animation`) |
| Accessibility | `accessibility-and-inclusive-design`, `dec-accessibility`, `inclusive-design` (+ `ios-accessibility`) |
| Copy / microcopy / content | `ux-writing-and-content` |
| A flow (onboarding, auth, checkout, settings, search, paywall, permissions, errors, tables…) | the matching `flow-*` — or defer to `/userflow` |
| Wireframe / sketch / block out a screen | the matching `wireframe-*` — or defer to `/wireframe` |
| Audit / critique / "is this good" / heuristic eval | `usability-heuristics`, `dec-nielsen-heuristics`, `visual-qa`, `accessibility-audit`, `anti-slop-design-law`, `ethical-design-and-dark-patterns` |
| Case study / portfolio / project narrative | defer to `case-study`; for AI agents it routes `ai-agent-case-study` plus evidence, decision, and writing skills |
| "Make it feel better" / polish / "feels off" | `make-interfaces-feel-better`, `visual-qa` |
| Cognitive load / UX laws / clarity | `dec-cognitive-load`, `dec-ux-laws`, `laws-of-ux-and-psychology`, `dec-krug-laws` |
| Landing / marketing page | `hallmark`, `anti-slop-design-law` |
| Nutrition / food / macro app | `macro-food-app-ui`, `dense-no-scroll-layout` |

Multiple signals → pick across families, still cap at 5, most-load-bearing first.

Keep the boundary explicit: `pm` owns what to build, for whom, why, how success is measured, and whether AI is appropriate. Design skills own how that decision becomes an interface. Count `pm` inside the five-skill cap when both are required.

## Defer to a family dispatcher

If the whole task sits inside one family, hand off instead of hand-picking — the family dispatcher already routes within its set:

- Native iOS → `/ios` · Web/cross-platform → `/design` · Design case study → `/case-study` · Design-eng principles → `/dec` · UX flow → `/userflow` · Typography → `/type` · Wireframing → `/wireframe`

Use `/usedesign` when the task **spans families** (e.g. "audit this iOS chart screen for accessibility" → `ios-charts-and-data-visualization` + `ios-accessibility` + `data-visualization`).

## Loading a skill (runtime-specific)

> **Claude Code / Claude:** invoke each picked skill via the `Skill` tool by its `name`.
> **Codex / other runtimes:** read the selected skill at the path reported by the host. Prefer enabled, direct skills over bundled duplicates. If only a namespaced skill is available, use its full reported name (for example `design-case-study-skills:case-study`). Skip unavailable skills and select the closest enabled alternative. A catalog entry from another host does not establish that the current host can invoke it.

The routing logic above is runtime-agnostic; only the load mechanism differs.

## Keeping the catalog current

From the usedesign repository, run `node scripts/build-catalog.mjs` to refresh the user cache from Claude, Codex and shared user skills. If the task runs in another checkout, use the script in the router's source repository. Check the current host's inventory for enabled project or plugin skills that the user-level scan does not cover.
