// Run with Node 18+: node update-repos.mjs
// Optional: set GITHUB_TOKEN env var for higher GitHub API rate limits.
// Generates ./repos.json consumed automatically by js/app.js.

import { writeFile } from 'node:fs/promises';

const USERNAME = 'munch007';
const OUTPUT_PATH = new URL('./repos.json', import.meta.url);

// Featured team collaboration repo outside the personal account
const EXTRA_REPOS = [
  {
    name: 'PuneSahayak',
    owner: 'Sakshi-4tech',
    url: 'https://github.com/Sakshi-4tech/PuneSahayak',
    description: 'Team Streamlit commute dashboard for Pune. Contributed the PMPML bus transport routing module.',
    language: 'Python',
    category: 'web',
    updated: '2026',
    priority: 1
  }
];

// Explicit descriptions/categories for key personal repos
const OVERRIDES = {
  toxiscope: {
    category: 'data',
    priority: 1,
    description: 'ML-based toxic gas detection prototype translating noisy sensor patterns into clear hazard classification.'
  },
  commutewise: {
    category: 'data',
    priority: 1,
    description: 'GTFS-based Pune public transport journey planner built to model real commuter routes and stops.'
  },
  'NASA-SPACE-APPS-2026': {
    category: 'data',
    priority: 1,
    description: 'Orbit Flare — NASA Space Apps 2026 submission harmonizing MODIS and VIIRS wildfire hotspot feeds.'
  },
  AICHESS: { category: 'python', priority: 2 },
  'Mini-Project': { category: 'web', priority: 2 },
  kawaai: { category: 'web', priority: 2 },
  NPCS: { category: 'archive', priority: 3 },
  'All-LCA-Assingnments': { category: 'archive', priority: 3 },
  'Hacker-rank-and-Nascom-Certifications': { category: 'archive', priority: 3 }
};

const classifyRepo = (repo) => {
  const override = OVERRIDES[repo.name];
  if (override?.category) return override.category;

  const text = `${repo.name} ${repo.description || ''} ${repo.language || ''}`.toLowerCase();
  if (/(gtfs|ml|gas|nasa|modis|viirs|data|transit|toxiscope|commutewise)/.test(text)) return 'data';
  if (/(html|css|javascript|typescript|streamlit|react|expo|web|portfolio|vercel)/.test(text)) return 'web';
  if (/python|chess/.test(text)) return 'python';
  return 'archive';
};

async function main() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': `${USERNAME}-portfolio-sync`
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const apiUrl = `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`;
  const res = await fetch(apiUrl, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API responded ${res.status}: ${res.statusText}`);
  }

  const raw = await res.json();
  if (!Array.isArray(raw)) {
    throw new Error('Unexpected GitHub API response format');
  }

  const mapped = raw
    .filter((r) => !r.archived && !r.fork)
    .map((r) => {
      const override = OVERRIDES[r.name] || {};
      return {
        name: r.name,
        owner: USERNAME,
        url: r.html_url,
        description: override.description || r.description || `Project repository under ${USERNAME}.`,
        language: r.language || 'Code',
        category: classifyRepo(r),
        updated: r.pushed_at ? r.pushed_at.slice(0, 7) : '2026',
        stars: r.stargazers_count || 0,
        priority: override.priority || 4
      };
    });

  const combined = [...EXTRA_REPOS, ...mapped].sort((a, b) => {
    if ((a.priority || 4) !== (b.priority || 4)) {
      return (a.priority || 4) - (b.priority || 4);
    }
    return String(b.updated).localeCompare(String(a.updated));
  });

  const output = {
    updatedAt: new Date().toISOString(),
    username: USERNAME,
    count: combined.length,
    repos: combined.map(({ priority, ...clean }) => clean)
  };

  await writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2) + '\n', 'utf8');
  console.log(`Updated repos.json with ${output.count} repositories.`);
}

main().catch((err) => {
  console.error('Sync failed (existing repos.json untouched):', err.message);
  process.exit(1);
});
