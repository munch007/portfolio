// Fetches public repo data for GH_USER and writes data/repos.json.
// Run by .github/workflows/update-data.yml. Keeps the old file if the fetch fails.
import { readFile, writeFile } from "node:fs/promises";

const user = process.env.GH_USER || "munch007";
const token = process.env.GITHUB_TOKEN;
const out = new URL("../data/repos.json", import.meta.url);
const headers = {
  "User-Agent": "portfolio-updater",
  Accept: "application/vnd.github+json"
};
if (token) headers.Authorization = `Bearer ${token}`;

async function get(url) {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.json();
}

let raw, profile;
if (process.env.REPOS_FIXTURE) {
  raw = JSON.parse(await readFile(process.env.REPOS_FIXTURE, "utf8"));
  profile = { login: user, public_repos: raw.length };
} else {
  raw = await get(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed&type=owner`);
  profile = await get(`https://api.github.com/users/${user}`);
}

const repos = raw
  .map(r => ({
    name: r.name,
    description: r.description,
    language: r.language,
    stars: r.stargazers_count ?? r.stars ?? 0,
    forks: r.forks_count ?? r.forks ?? 0,
    pushed_at: r.pushed_at,
    html_url: r.html_url,
    homepage: r.homepage || "",
    topics: Array.isArray(r.topics) ? r.topics : [],
    fork: !!r.fork
  }))
  .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

const next = {
  user: { login: profile.login, public_repos: profile.public_repos },
  repos
};

let prev = {};
try {
  prev = JSON.parse(await readFile(out, "utf8"));
} catch {}

if (JSON.stringify({ user: prev.user, repos: prev.repos }) === JSON.stringify(next)) {
  console.log("No changes in repo data.");
} else {
  await writeFile(
    out,
    JSON.stringify({ generated_at: new Date().toISOString(), source: "github api", ...next }, null, 2) + "\n"
  );
  console.log(`Updated data/repos.json with ${repos.length} repos.`);
}
