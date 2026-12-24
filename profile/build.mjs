// GitHub profile README made of contribution squares.
// Run: node profile/build.mjs
// Fetches real GitHub numbers; falls back to clearly labelled sample data.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

/* ------------------------------ CONFIG ------------------------------ */
const CONFIG = {
  username: 'alizukhruf',
  nameLines: ['ALI', 'ZUKHRUF'],
  role: 'Full Stack Developer · CEO, Logic Forge',
  location: 'Pakistan',
  about: [ // newest first, like git log
    'Currently shipping: Forge App Store & My Forge Room',
    'Building real-time apps, Android apps & dev tools',
    'Supabase, MongoDB and SQL on the data side',
    'React front ends, .NET and Node APIs behind them',
    'CEO at Logic Forge — products, end to end',
  ],
  stack: [
    { name: 'JavaScript', label: 'JS', color: '#f7df1e', fg: '#111111' },
    { name: 'React', label: 'react', color: '#12333d', fg: '#61dafb' },
    { name: '.NET', label: '.NET', color: '#512bd4', fg: '#ffffff' },
    { name: 'HTML', label: '</>', color: '#e34f26', fg: '#ffffff' },
    { name: 'CSS', label: '{ }', color: '#1572b6', fg: '#ffffff' },
    { name: 'Supabase', label: 'bolt', color: '#123528', fg: '#3ecf8e' },
    { name: 'MongoDB', label: 'leaf', color: '#123528', fg: '#47a248' },
    { name: 'SQL', label: 'SQL', color: '#336791', fg: '#ffffff' },
  ],
  projects: [
    { repo: 'personal-cloud', desc: ['Private, self-hosted cloud storage for Windows —', 'Express API, React front end, Electron shell.'], tags: ['React', 'Electron'] },
    { repo: 'logic-forge-storefront', desc: ['Supabase-backed e-commerce storefront', 'for The Logic Forge.'], tags: ['TypeScript', 'Supabase'] },
    { repo: 'logic_forge', desc: ['The Logic Forge agency website — services,', 'projects, pricing and admin panel.'], tags: ['React', 'Vercel'] },
    { repo: 'InventoryApi', desc: ['Inventory management API built with', 'ASP.NET Core and SQL.'], tags: ['.NET', 'SQL'] },
  ],
  links: [
    { label: 'GitHub', sub: '@alizukhruf', url: 'https://github.com/alizukhruf', icon: 'GH' },
    { label: 'Logic Forge', sub: 'agency website', url: 'https://logic-forge-eosin.vercel.app', icon: 'LF' },
    { label: 'Forge App Store', sub: 'my apps, one store', url: 'https://forge-app-store.vercel.app', icon: 'AS' },
    { label: 'Repositories', sub: 'all public work', url: 'https://github.com/alizukhruf?tab=repositories', icon: '</>' },
  ],
};

/* ------------------------------ THEMES ------------------------------ */
const THEMES = {
  dark: {
    bg: '#0d1117', surface: '#161b22', border: '#30363d',
    text: '#e6edf3', muted: '#8b949e', accent: '#39d353',
    ramp: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353', '#56d364', '#7ee787'],
  },
  light: {
    bg: '#fffdf5', surface: '#f6f8fa', border: '#d0d7de',
    text: '#1f2328', muted: '#656d76', accent: '#1a7f37',
    ramp: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39', '#144d2a', '#0b2e1a'],
  },
};
const LANG_COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', 'C#': '#178600', CSS: '#663399',
  HTML: '#e34c26', Python: '#3572A5', Java: '#b07219', Kotlin: '#A97BFF',
  Shell: '#89e051', PHP: '#4F5D95', Dart: '#00B4AB', 'C++': '#f34b7d',
};
const FALLBACK_COLORS = ['#39d353', '#58a6ff', '#f778ba', '#ffa657', '#bc8cff', '#79c0ff'];

/* ------------------------------ HELPERS ------------------------------ */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const FONT = `-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, 'SF Mono', Menlo, Consolas, monospace`;
const DUR = 12;

// SMIL fade-in that holds, then clears so the card rebuilds in a loop.
function anim(delay = 0, holdUntil = 0.88, max = 1) {
  const t1 = Math.min(delay / DUR, 0.7);
  const t2 = Math.min(t1 + 0.03, 0.75);
  return `<animate attributeName="opacity" values="0;0;${max};${max};0;0" keyTimes="0;${t1.toFixed(3)};${t2.toFixed(3)};${holdUntil};0.94;1" dur="${DUR}s" repeatCount="indefinite"/>`;
}
// Batches many squares into one animated group per colour+delay bucket,
// keeping the header/streak SVGs small.
class SqBatch {
  constructor() { this.map = new Map(); }
  add(x, y, s, fill, delay = 0, opacity = 1, rx = 2) {
    const d = Math.round(delay * 10) / 10;
    const key = `${fill}|${d}|${opacity}`;
    if (!this.map.has(key)) this.map.set(key, []);
    this.map.get(key).push(`<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${s}" height="${s}" rx="${rx}" fill="${fill}"/>`);
  }
  render() {
    return [...this.map.entries()].map(([key, rects]) => {
      const [, d, op] = key.split('|');
      return `<g opacity="${op}">${anim(Number(d), 0.88, Number(op))}${rects.join('')}</g>`;
    }).join('\n');
  }
}
function sq(x, y, s, fill, delay = 0, opacity = 1, rx = 2) {
  return `<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${s}" height="${s}" rx="${rx}" fill="${fill}" opacity="${opacity}">${anim(delay)}</rect>`;
}
function text(x, y, str, { size = 20, fill, weight = 400, family = FONT, anchor = 'start', delay = 0, spacing = '' } = {}) {
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${spacing ? ` letter-spacing="${spacing}"` : ''}>${esc(str)}${anim(delay)}</text>`;
}
function card(w, h, t, inner, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<style>@media (prefers-reduced-motion: reduce){animate,animateTransform{display:none}}</style>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="14" fill="${t.bg}" stroke="${t.border}" stroke-width="2"/>
${inner}
</svg>
`;
}
// Deterministic pseudo-random for the "random contribution graph" states.
function seeded(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
function hash7(str) {
  let h = 5381; for (const c of str) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
  return h.toString(16).padStart(7, '0').slice(0, 7);
}

/* 5x7 pixel font (only the glyphs the name needs, plus a few spare) */
const FONT5 = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
};

/* ------------------------------ DATA ------------------------------ */
async function getJSON(url) {
  const headers = { 'User-Agent': 'alizukhruf-profile-readme', Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

async function fetchContributions(u) {
  try {
    const res = await fetch(`https://github.com/users/${u}/contributions`, {
      headers: { 'User-Agent': 'alizukhruf-profile-readme' }, signal: AbortSignal.timeout(15000),
    });
    const html = await res.text();
    const counts = {};
    for (const m of html.matchAll(/for="(contribution-day-component-[^"]+)"[^>]*>([^<]+)</g)) {
      const n = m[2].match(/^(\d+) contribution/);
      counts[m[1]] = n ? Number(n[1]) : 0;
    }
    const days = [];
    for (const m of html.matchAll(/data-date="([\d-]+)" id="(contribution-day-component-[^"]+)" data-level="(\d)"/g)) {
      days.push({ date: m[1], level: Number(m[3]), count: counts[m[2]] ?? 0 });
    }
    days.sort((a, b) => a.date.localeCompare(b.date));
    return days.length ? days : null;
  } catch { return null; }
}

async function fetchData() {
  const u = CONFIG.username;
  const sample = {
    sample: true,
    stats: { commits: 128, prs: 24, issues: 9, stars: 17, repos: 12 },
    languages: [['JavaScript', 45], ['TypeScript', 20], ['C#', 15], ['CSS', 12], ['HTML', 8]],
    days: null, repoInfo: {},
  };
  try {
    const [user, repos, commits, prs, issues] = await Promise.all([
      getJSON(`https://api.github.com/users/${u}`),
      getJSON(`https://api.github.com/users/${u}/repos?per_page=100`),
      getJSON(`https://api.github.com/search/commits?q=author:${u}`),
      getJSON(`https://api.github.com/search/issues?q=author:${u}+type:pr`),
      getJSON(`https://api.github.com/search/issues?q=author:${u}+type:issue`),
    ]);
    const repoInfo = {};
    let stars = 0;
    for (const r of repos) { repoInfo[r.name] = r; if (!r.fork) stars += r.stargazers_count; }

    const langBytes = {};
    await Promise.all(repos.filter((r) => !r.fork).map(async (r) => {
      try {
        const langs = await getJSON(r.languages_url);
        for (const [k, v] of Object.entries(langs)) langBytes[k] = (langBytes[k] || 0) + v;
      } catch { /* one repo failing should not break the profile */ }
    }));
    const totalBytes = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
    const languages = Object.entries(langBytes)
      .map(([k, v]) => [k, (v / totalBytes) * 100])
      .sort((a, b) => b[1] - a[1]).slice(0, 6);

    const days = await fetchContributions(u);

    return {
      sample: false,
      stats: {
        commits: commits.total_count, prs: prs.total_count, issues: issues.total_count,
        stars, repos: user.public_repos,
      },
      languages: languages.length ? languages : sample.languages,
      days, repoInfo,
    };
  } catch (err) {
    // Unauthenticated API calls share a small rate limit and can 403.
    // On Forge's machine, fall back to the authenticated GitHub helper
    // (stored token) so the daily refresh still gets real numbers.
    const helper = `${process.env.HOME}/workspace/custom-connectors/custom.github/bin/github.py`;
    if (existsSync(helper)) {
      try {
        const out = execFileSync('python3', [helper, 'profile-data', u],
          { encoding: 'utf8', timeout: 120000 });
        const data = JSON.parse(out);
        console.warn('Unauthenticated fetch failed; used authenticated helper data.');
        return { sample: false, ...data, days: await fetchContributions(u) };
      } catch (e) {
        console.warn('Authenticated helper also failed:', e.message);
      }
    }
    console.warn('GitHub fetch failed, using sample data:', err.message);
    return sample;
  }
}

function streaks(days) {
  if (!days) {
    // Sample year so the card still renders before the first real fetch.
    const rand = seeded(42); const out = []; const today = new Date();
    for (let i = 363; i >= 0; i--) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      const count = rand() < 0.45 ? 0 : Math.floor(rand() * 9);
      out.push({ date: d.toISOString().slice(0, 10), count, level: count === 0 ? 0 : Math.min(4, 1 + Math.floor(count / 3)) });
    }
    days = out;
  }
  let longest = 0, run = 0, longestEnd = 0;
  days.forEach((d, i) => {
    run = d.count > 0 ? run + 1 : 0;
    if (run > longest) { longest = run; longestEnd = i; }
  });
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current++;
    else if (i === days.length - 1) continue; // today may simply not be done yet
    else break;
  }
  return {
    days, longest, current,
    total: days.reduce((a, d) => a + d.count, 0),
    longestStart: longest ? days[longestEnd - longest + 1].date : null,
    longestEnd: longest ? days[longestEnd].date : null,
  };
}

/* ------------------------------ CARDS ------------------------------ */
const avatarGrid = JSON.parse(readFileSync(join(here, 'avatar-grid.json'), 'utf8'));
const avatarColors = existsSync(join(here, 'avatar-colors.json'))
  ? JSON.parse(readFileSync(join(here, 'avatar-colors.json'), 'utf8')) : null;

function headerCard(t, themeName) {
  const parts = [];
  const batch = new SqBatch();
  // Face: 40x40 squares. Dark theme maps brightness up the ramp; light flips it.
  const cell = 8, size = 7;
  for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) {
    const lvl = avatarGrid[y][x];
    if (lvl < 0) continue; // background removed -> square stays empty
    // Real sampled colours keep the face clearly visible in both themes.
    const fill = avatarColors?.[y]?.[x] || t.ramp[themeName === 'dark' ? lvl : 6 - lvl];
    batch.add(52 + x * cell, 50 + y * cell, size, fill, (x + y) * 0.012, 1, 1.5);
  }
  // Name: starts as a random contribution graph, then the letters light up.
  const rand = seeded(7);
  const lines = CONFIG.nameLines;
  const cols = Math.max(...lines.map((l) => l.length)) * 6 - 1;
  const rows = lines.length * 8 - 1;
  const ncell = 17, nsize = 14.5, ox = 452, oy = 54;
  const lit = new Set();
  lines.forEach((line, li) => {
    [...line.toUpperCase()].forEach((ch, ci) => {
      (FONT5[ch] || FONT5[' ']).forEach((row, ry) => {
        [...row].forEach((p, rx) => { if (p === '#') lit.add(`${ci * 6 + rx},${li * 8 + ry}`); });
      });
    });
  });
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const px = ox + x * ncell, py = oy + y * ncell;
    if (lit.has(`${x},${y}`)) {
      batch.add(px, py, nsize, t.ramp[5], 0.5 + x * 0.045, 1, 3);
    } else if (rand() < 0.55) {
      batch.add(px, py, nsize, t.ramp[1 + Math.floor(rand() * 2)], rand() * 0.4, 0.55, 3);
    }
  }
  parts.push(batch.render());
  parts.push(text(ox, 356, CONFIG.role, { size: 27, fill: t.text, weight: 600, delay: 2.4 }));
  parts.push(text(ox, 392, `@${CONFIG.username}  ·  ${CONFIG.location}`, { size: 21, fill: t.muted, family: MONO, delay: 2.7 }));
  return card(1280, 420, t, parts.join('\n'), `${CONFIG.nameLines.join(' ')} — ${CONFIG.role}`);
}

function aboutCard(t) {
  const parts = [text(44, 58, '$ git log --graph --oneline', { size: 24, fill: t.accent, family: MONO, weight: 600, delay: 0.2 })];
  const x = 72, y0 = 108, step = 50;
  const total = (CONFIG.about.length - 1) * step;
  parts.push(`<line x1="${x}" y1="${y0 - 8}" x2="${x}" y2="${y0 + total + 8}" stroke="${t.ramp[3]}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${total + 16}" stroke-dashoffset="${total + 16}"><animate attributeName="stroke-dashoffset" values="${total + 16};${total + 16};0;0;${total + 16}" keyTimes="0;0.04;0.3;0.88;0.94" dur="${DUR}s" repeatCount="indefinite"/></line>`);
  CONFIG.about.forEach((line, i) => {
    const y = y0 + i * step, d = 0.4 + i * 0.45;
    parts.push(`<circle cx="${x}" cy="${y - 8}" r="9" fill="${t.bg}" stroke="${t.accent}" stroke-width="3">${anim(d)}</circle>`);
    parts.push(sq(x - 4, y - 12, 8, t.accent, d, 1, 2));
    parts.push(text(x + 34, y, hash7(line), { size: 21, fill: t.accent, family: MONO, delay: d }));
    parts.push(text(x + 150, y, line, { size: 24, fill: t.text, delay: d + 0.1 }));
    if (i === 0) parts.push(text(1236, y, '(HEAD -> main)', { size: 20, fill: t.muted, family: MONO, anchor: 'end', delay: d + 0.2 }));
  });
  return card(1280, 380, t, parts.join('\n'), 'About — git log');
}

function logo(item, cx, cy, t) {
  const s = 58;
  const base = `<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="12" fill="${item.color}"/>`;
  if (item.label === 'react') {
    const ell = [0, 60, 120].map((a) => `<ellipse cx="${cx}" cy="${cy}" rx="24" ry="9.5" fill="none" stroke="${item.fg}" stroke-width="2.5" transform="rotate(${a} ${cx} ${cy})"/>`).join('');
    return base + ell + `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${item.fg}"/>`;
  }
  if (item.label === 'bolt') {
    return base + `<path d="M ${cx + 4} ${cy - 24} L ${cx - 13} ${cy + 4} L ${cx - 1} ${cy + 4} L ${cx - 4} ${cy + 24} L ${cx + 13} ${cy - 4} L ${cx + 1} ${cy - 4} Z" fill="${item.fg}"/>`;
  }
  if (item.label === 'leaf') {
    return base + `<path d="M ${cx} ${cy - 25} C ${cx + 16} ${cy - 8}, ${cx + 14} ${cy + 12}, ${cx} ${cy + 22} C ${cx - 14} ${cy + 12}, ${cx - 16} ${cy - 8}, ${cx} ${cy - 25} Z" fill="${item.fg}"/><line x1="${cx}" y1="${cy - 20}" x2="${cx}" y2="${cy + 25}" stroke="${item.color}" stroke-width="2.5"/>`;
  }
  const fs = item.label.length > 2 ? 19 : 24;
  return base + `<text x="${cx}" y="${cy + fs * 0.36}" font-family="${MONO}" font-size="${fs}" font-weight="700" fill="${item.fg}" text-anchor="middle">${esc(item.label)}</text>`;
}

function stackCard(t) {
  const parts = [text(44, 56, 'Stack', { size: 26, fill: t.text, weight: 700, delay: 0.2 })];
  const tileW = 140, gap = 14, x0 = 31, y = 78, tileH = 132;
  CONFIG.stack.forEach((item, i) => {
    const x = x0 + i * (tileW + gap), cx = x + tileW / 2, d = 0.3 + i * 0.22;
    parts.push(`<g transform="translate(${cx} ${y + tileH / 2})"><animateTransform attributeName="transform" type="scale" additive="sum" values="0.5;0.5;1;1;0.5" keyTimes="0;${(d / DUR).toFixed(3)};${((d + 0.45) / DUR).toFixed(3)};0.88;0.94" dur="${DUR}s" repeatCount="indefinite"/>${anim(d)}<rect x="${-tileW / 2}" y="${-tileH / 2}" width="${tileW}" height="${tileH}" rx="14" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>${logo(item, 0, -18, t)}<text x="0" y="46" font-family="${FONT}" font-size="20" font-weight="600" fill="${t.text}" text-anchor="middle">${esc(item.name)}</text></g>`);
  });
  return card(1280, 240, t, parts.join('\n'), 'Tech stack');
}

function statsCard(t, data) {
  const items = [
    ['Commits', data.stats.commits], ['Pull Requests', data.stats.prs],
    ['Issues', data.stats.issues], ['Stars', data.stats.stars], ['Repos', data.stats.repos],
  ];
  const parts = [text(36, 56, 'GitHub Stats', { size: 26, fill: t.text, weight: 700, delay: 0.2 })];
  if (data.sample) parts.push(text(594, 56, 'Sample data', { size: 18, fill: t.muted, family: MONO, anchor: 'end', delay: 0.2 }));
  const baseline = 312, colW = 112, x0 = 46;
  items.forEach(([label, value], i) => {
    const cx = x0 + i * colW + 44;
    const blocks = value === 0 ? 1 : Math.max(2, Math.min(10, Math.round(Math.log10(value + 1) * 4)));
    for (let b = 0; b < blocks; b++) {
      const shade = value === 0 ? 0 : Math.min(6, 2 + Math.floor(b / 2));
      parts.push(sq(cx - 17, baseline - (b + 1) * 19, 34, t.ramp[shade], 0.4 + i * 0.25 + b * 0.12, 1, 4));
    }
    parts.push(text(cx, baseline - blocks * 19 - 14, String(value), { size: 30, fill: t.text, weight: 700, anchor: 'middle', delay: 0.6 + i * 0.25 }));
    parts.push(text(cx, baseline + 32, label, { size: 17, fill: t.muted, anchor: 'middle', delay: 0.7 + i * 0.25 }));
  });
  return card(630, 380, t, parts.join('\n'), 'GitHub stats');
}

function languagesCard(t, data) {
  const parts = [text(36, 56, 'Languages', { size: 26, fill: t.text, weight: 700, delay: 0.2 })];
  if (data.sample) parts.push(text(594, 56, 'Sample data', { size: 18, fill: t.muted, family: MONO, anchor: 'end', delay: 0.2 }));
  const langs = data.languages.map(([name, pct], i) => ({ name, pct, color: LANG_COLORS[name] || FALLBACK_COLORS[i % FALLBACK_COLORS.length] }));
  const squares = [];
  let acc = 0;
  langs.forEach((l) => { const n = Math.round(l.pct); for (let k = 0; k < n; k++) squares.push(l.color); acc += n; });
  while (squares.length < 100) squares.push(t.ramp[0]);
  const cell = 27, size = 23, ox = 40, oy = 86;
  const batch = new SqBatch();
  squares.slice(0, 100).forEach((color, i) => {
    const x = ox + (i % 10) * cell, y = oy + Math.floor(i / 10) * cell;
    batch.add(x, y, size, color, 0.3 + i * 0.018, 1, 4);
  });
  parts.push(batch.render());
  langs.forEach((l, i) => {
    const y = 116 + i * 42, d = 0.8 + i * 0.25;
    parts.push(sq(348, y - 16, 18, l.color, d, 1, 4));
    parts.push(text(378, y, l.name, { size: 21, fill: t.text, delay: d }));
    parts.push(text(594, y, `${l.pct.toFixed(1)}%`, { size: 21, fill: t.muted, family: MONO, anchor: 'end', delay: d }));
  });
  return card(630, 380, t, parts.join('\n'), 'Languages by share of code');
}

function streakCard(t, data) {
  const s = streaks(data.days);
  const parts = [text(44, 56, 'Contributions', { size: 26, fill: t.text, weight: 700, delay: 0.2 })];
  if (data.sample || !data.days) parts.push(text(1236, 56, 'Sample data', { size: 18, fill: t.muted, family: MONO, anchor: 'end', delay: 0.2 }));
  const first = new Date(s.days[0].date + 'T00:00:00Z');
  const start = new Date(first); start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const cell = 15, size = 12, ox = 44, oy = 96;
  const longSet = new Set();
  if (s.longestStart) {
    let d = new Date(s.longestStart + 'T00:00:00Z');
    const end = new Date(s.longestEnd + 'T00:00:00Z');
    while (d <= end) { longSet.add(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
  }
  let longIdx = 0;
  const batch = new SqBatch();
  for (const day of s.days) {
    const d = new Date(day.date + 'T00:00:00Z');
    const col = Math.floor((d - start) / (7 * 86400000));
    const row = d.getUTCDay();
    const isLong = longSet.has(day.date);
    const idx = isLong ? 6 : [0, 2, 3, 4, 5][day.level] ?? 0;
    const delay = isLong ? 1.2 + (longIdx++) * 0.14 : 0.3 + col * 0.02;
    batch.add(ox + col * cell, oy + row * cell, size, t.ramp[idx], delay, 1, 2.5);
  }
  parts.push(batch.render());
  const rx = 920;
  const rows = [
    [String(s.total), 'contributions in the last year'],
    [`${s.current} days`, 'current streak'],
    [`${s.longest} days`, s.longestStart ? `longest streak · ${s.longestStart} to ${s.longestEnd}` : 'longest streak'],
  ];
  rows.forEach(([big, small], i) => {
    const y = 128 + i * 78, d = 1 + i * 0.4;
    parts.push(text(rx, y, big, { size: 38, fill: t.accent, weight: 800, delay: d }));
    parts.push(text(rx, y + 30, small, { size: 18, fill: t.muted, delay: d + 0.1 }));
  });
  parts.push(text(44, 330, 'Brightest squares = longest streak, lighting up day by day', { size: 18, fill: t.muted, family: MONO, delay: 2.2 }));
  return card(1280, 360, t, parts.join('\n'), 'Contribution streak');
}

function projectsHeading(t) {
  const rand = seeded(11); const parts = [];
  for (let i = 0; i < 16; i++) parts.push(sq(44 + i * 22, 34, 16, t.ramp[1 + Math.floor(rand() * 5)], i * 0.06, 1, 3));
  parts.push(text(44, 84, 'Featured Projects', { size: 30, fill: t.text, weight: 800, delay: 0.5 }));
  return card(1280, 112, t, parts.join('\n'), 'Featured projects');
}

function projectCard(t, proj, data) {
  const info = data.repoInfo[proj.repo] || {};
  const lang = info.language || proj.tags[0];
  const stars = info.stargazers_count ?? 0;
  const parts = [];
  const rand = seeded(hash7(proj.repo).charCodeAt(0) * 31);
  for (let i = 0; i < 5; i++) parts.push(sq(36 + i * 24, 34, 17, t.ramp[2 + Math.floor(rand() * 4)], i * 0.1, 1, 3));
  parts.push(text(36, 96, proj.repo, { size: 30, fill: t.accent, weight: 700, family: MONO, delay: 0.4 }));
  proj.desc.forEach((line, i) => parts.push(text(36, 132 + i * 30, line, { size: 21, fill: t.text, delay: 0.6 + i * 0.15 })));
  let x = 36;
  parts.push(`<circle cx="${x + 8}" cy="205" r="8" fill="${LANG_COLORS[lang] || t.accent}">${anim(1)}</circle>`);
  parts.push(text(x + 26, 213, lang, { size: 19, fill: t.muted, delay: 1 }));
  parts.push(`<path d="M 540 196 l 4.7 9.5 10.5 1.5 -7.6 7.4 1.8 10.4 -9.4 -4.9 -9.4 4.9 1.8 -10.4 -7.6 -7.4 10.5 -1.5 Z" fill="#e3b341">${anim(1.1)}</path>`);
  parts.push(text(594, 213, String(stars), { size: 19, fill: t.muted, anchor: 'end', delay: 1.1 }));
  return card(630, 240, t, parts.join('\n'), proj.repo);
}

function linkCard(t, link) {
  const parts = [
    `<rect x="24" y="22" width="52" height="52" rx="12" fill="${t.ramp[3]}">${anim(0.2)}</rect>`,
    text(50, 57, link.icon, { size: link.icon.length > 2 ? 17 : 21, fill: '#ffffff', weight: 800, family: MONO, anchor: 'middle', delay: 0.3 }),
    text(92, 48, link.label, { size: 22, fill: t.text, weight: 700, delay: 0.4 }),
    text(92, 76, link.sub, { size: 17, fill: t.muted, delay: 0.5 }),
  ];
  return card(305, 96, t, parts.join('\n'), link.label);
}

function footerCard(t) {
  const parts = [text(44, 56, '$ git push origin main', { size: 24, fill: t.accent, family: MONO, weight: 600, delay: 0.2 })];
  const n = 44, cell = 20, size = 16;
  const batch = new SqBatch();
  for (let i = 0; i < n; i++) {
    batch.add(44 + i * cell, 84, size, t.ramp[i % 5 === 4 ? 6 : 4], 0.6 + i * 0.07, 1, 3);
  }
  parts.push(batch.render());
  parts.push(text(44 + n * cell + 24, 100, 'Everything up-to-date', { size: 24, fill: t.text, weight: 700, delay: 0.6 + n * 0.07 }));
  return card(1280, 140, t, parts.join('\n'), 'git push origin main — everything up-to-date');
}

/* ------------------------------ README ------------------------------ */
function picture(name, alt, width = '100%') {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="profile/${name}-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="profile/${name}-light.svg">
  <img alt="${esc(alt)}" src="profile/${name}-dark.svg" width="${width}">
</picture>`;
}
function linkedPicture(name, alt, url, width) {
  return `<a href="${url}">${picture(name, alt, width)}</a>`;
}

function readme() {
  const proj = CONFIG.projects.map((p, i) =>
    linkedPicture(`project-${i + 1}`, p.repo, `https://github.com/${CONFIG.username}/${p.repo}`, '49%'));
  const links = CONFIG.links.map((l, i) => linkedPicture(`link-${i + 1}`, l.label, l.url, '23%'));
  return `<!-- ${CONFIG.nameLines.join(' ')} — profile built out of contribution squares.
     Cards are animated SVGs generated by profile/build.mjs and refreshed daily by GitHub Actions. -->

${picture('header', `${CONFIG.nameLines.join(' ')} — ${CONFIG.role}`)}

${picture('about', 'About me, as a git log')}

${picture('stack', 'Tech stack')}

${picture('stats', 'GitHub stats', '49%')}
${picture('languages', 'Languages', '49%')}

${picture('streak', 'Contribution streak')}

${picture('projects-heading', 'Featured projects')}

${proj[0]}
${proj[1]}

${proj[2]}
${proj[3]}

${links.join('\n')}

${picture('footer', 'git push origin main — everything up-to-date')}
`;
}

/* ------------------------------ BUILD ------------------------------ */
const data = await fetchData();
console.log(data.sample ? 'Using SAMPLE data (fetch failed)' : `Real data: ${JSON.stringify(data.stats)} languages=${data.languages.map((l) => l[0]).join(',')}`);

const cards = {
  header: (t, n) => headerCard(t, n),
  about: (t) => aboutCard(t),
  stack: (t) => stackCard(t),
  stats: (t) => statsCard(t, data),
  languages: (t) => languagesCard(t, data),
  streak: (t) => streakCard(t, data),
  'projects-heading': (t) => projectsHeading(t),
  footer: (t) => footerCard(t),
};
CONFIG.projects.forEach((p, i) => { cards[`project-${i + 1}`] = (t) => projectCard(t, p, data); });
CONFIG.links.forEach((l, i) => { cards[`link-${i + 1}`] = (t) => linkCard(t, l); });

mkdirSync(here, { recursive: true });
for (const [name, fn] of Object.entries(cards)) {
  for (const themeName of ['dark', 'light']) {
    writeFileSync(join(here, `${name}-${themeName}.svg`), fn(THEMES[themeName], themeName));
  }
}
writeFileSync(join(root, 'README.md'), readme());
console.log(`Wrote ${Object.keys(cards).length * 2} SVG cards + README.md`);
