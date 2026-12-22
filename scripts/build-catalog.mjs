#!/usr/bin/env node
/**
 * build-catalog.mjs — scan an installed skills directory, keep the design skills,
 * and emit a catalog (JSON + Markdown) the /usedesign router consults.
 *
 * Usage: node scripts/build-catalog.mjs [skillsDir] [outDir]
 *   Without skillsDir, scan the Claude, Codex and shared user skill directories.
 *   outDir defaults to the usedesign directory under the user cache.
 *
 * Match declared skill names to a family or a curated standalone command.
 * Reasoning/critique families (blind-*, si-*, nd-*, vd-*) are intentionally excluded.
 */

import { readdirSync, readFileSync, existsSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const codexHome = process.env.CODEX_HOME || join(homedir(), '.codex');
const roots = process.argv[2] ? [process.argv[2]] : [
  join(codexHome, 'skills'), join(homedir(), '.agents/skills'), join(homedir(), '.claude/skills'),
].filter(existsSync);
const outDir = process.argv[3] || join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'usedesign');

const FAMILY_PREFIXES = [
  ['ios-', 'iOS (native)'],
  ['dec-', 'Design Engineering Canon'],
  ['flow-', 'UX Flows'],
  ['wireframe-', 'Wireframing'],
  ['tufte-', 'Data visualization'],
  ['nng-', 'Usability'],
  ['case-study-', 'Case studies'],
  ['brand-', 'Brand identity'],
  ['folio-', 'Portfolio'],
];

const TYPOGRAPHY = new Set([
  'body-text-and-reading', 'color-and-icon-fonts', 'design-token-generation',
  'editorial-web-typography', 'font-loading-and-performance', 'hierarchy-and-scale',
  'international-typography', 'microtypography', 'motion-typography',
  'responsive-typography', 'type', 'type-foundations',
  'typeface-anatomy', 'typeface-pairing', 'typeface-selection',
  'typography-accessibility', 'typography-audit', 'typography-critique',
  'typography-layout-systems', 'ui-component-typography', 'variable-fonts',
]);

const CROSS_CUTTING = new Set([
  'agent-interface-design', 'always-design-system', 'apple-design',
  'apple-hig', 'atomic-design', 'atomic-design-system',
  'awww', 'awwwards-interface-evaluation', 'brand',
  'canvas-design', 'clarifying-strategy', 'conducting-research',
  'creating-touchpoints', 'design-brief', 'design-consultation',
  'design-critique', 'design-director', 'design-guide', 'design-handoff',
  'design-html', 'design-md', 'design-md-extractor',
  'design-review', 'design-shotgun', 'design-system',
  'design-system-audit', 'design-system-extraction', 'design-system-frameworks',
  'design-system-governance', 'design-system-management', 'design-system-patterns',
  'designbiz', 'designing-identity', 'enforce-scannable-density',
  'forms-and-data-entry', 'frontend-design', 'huashu-design',
  'imagegen-frontend-web', 'information-architecture-and-navigation', 'interaction-design-fundamentals',
  'internationalization-and-localization', 'liquid-glass-web', 'managing-brand-assets',
  'onboarding-and-empty-states', 'open-design-landing', 'open-design-landing-deck',
  'performance-and-perceived-speed', 'plan-design-review', 'platform-conventions',
  'platform-design', 'portfolio', 'portfolio-auditor',
  'portfolio-builder', 'portfolio-tailor', 'portfolio-writer',
  'replica-design', 'responsive-and-multi-device', 'service-design-fundamentals',
  'slide-principles', 'swiftui-design', 'swiss-design',
  'technical-microcopy-editor', 'typography-system', 'ui-rules',
  'ui-skills', 'ui-tokens', 'ui-ux-pro-max',
  'web-design-guidelines',

  'accessibility-and-inclusive-design', 'accessibility-audit', 'anti-slop-design-law',
  'app-motion-and-animation', 'color-and-elevation', 'components-and-states', 'data-visualization',
  'ai-agent-case-study', 'case-study', 'case-study-design-decisions', 'case-study-story-map',
  'case-study-storytelling', 'case-study-writing',
  'design', 'design-tokens', 'dense-no-scroll-layout', 'ethical-design-and-dark-patterns',
  'grid-and-spacing', 'hallmark', 'iconography-and-imagery', 'inclusive-design',
  'interaction-and-motion', 'laws-of-ux-and-psychology', 'layout-and-composition',
  'macro-food-app-ui', 'make-interfaces-feel-better', 'tufte', 'usability-heuristics',
  'userflow', 'ux-writing-and-content', 'visual-qa',
]);

function familyOf(name) {
  if (TYPOGRAPHY.has(name)) return 'Typography';
  if (name === 'ios26-hig-patterns') return 'iOS (native)';
  for (const [prefix, family] of FAMILY_PREFIXES) {
    if (name === prefix.slice(0, -1) || name.startsWith(prefix)) return family;
  }
  return CROSS_CUTTING.has(name) ? 'Cross-cutting' : null;
}

// Fold indented scalar continuations for the one-line index.
function field(header, key) {
  const match = header.match(new RegExp('^' + key + ':[ \\t]*(.*(?:\\n[ \\t]+.*)*)', 'm'));
  if (!match) return '';
  const value = match[1].replace(/^[>|][-+]?\s*/, '').replace(/\s+/g, ' ').trim();
  if (value.startsWith('"')) {
    try { return JSON.parse(value); } catch { return ''; }
  }
  return value.replace(/^'(.*)'$/, '$1').replace(/''/g, "'");
}

const entries = [];
const seen = new Set();
for (const skillsDir of roots) {
  for (const folder of readdirSync(skillsDir)) {
    const file = join(skillsDir, folder, 'SKILL.md');
    if (!existsSync(file) || !statSync(file).isFile()) continue;
    const source = readFileSync(file, 'utf8');
    if (/catalogue entry advertises the skill in Open Design/i.test(source)) continue;
    const header = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/)?.[1];
    if (!header) continue;
    const name = field(header, 'name');
    const family = familyOf(name);
    if (!family || seen.has(name)) continue;
    const description = field(header, 'description');
    if (!description) continue;
    seen.add(name);
    entries.push({ name, family, description });
  }
}

entries.sort((a, b) => a.family.localeCompare(b.family) || a.name.localeCompare(b.name));

// Family display order (dispatchers first within each family reads naturally).
const FAMILY_ORDER = ['Cross-cutting', 'Typography', ...FAMILY_PREFIXES.map(([, family]) => family)];
const byFamily = new Map(FAMILY_ORDER.map((f) => [f, []]));
for (const e of entries) (byFamily.get(e.family) || byFamily.set(e.family, []).get(e.family)).push(e);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'catalog.json'), JSON.stringify(entries, null, 2) + '\n');

let md = `# Design skill catalog\n\nGenerated by \`scripts/build-catalog.mjs\` from your installed skills. ${entries.length} design skills across ${[...byFamily].filter(([, v]) => v.length).length} families. Regenerate after adding skills: \`node scripts/build-catalog.mjs\`.\n`;
for (const family of FAMILY_ORDER) {
  const list = byFamily.get(family) || [];
  if (!list.length) continue;
  md += `\n## ${family} (${list.length})\n\n`;
  for (const e of list) md += `- **${e.name}** — ${e.description}\n`;
}
writeFileSync(join(outDir, 'catalog.md'), md);

console.log(`Cataloged ${entries.length} design skills from ${roots.length} skill directories`);
for (const family of FAMILY_ORDER) {
  const n = (byFamily.get(family) || []).length;
  if (n) console.log(`  ${family}: ${n}`);
}
