import {existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const main = 'game-src/main.js';
const admin = 'game-src/admin-main.js';
const retained = 'previous-public-release';
const manifestPath = '.vite/manifest.json';
const chunkPath = /^assets\/[\w.-]+$/;

function files(entries) {
  const names = new Set();
  for (const entry of entries) {
    for (const name of [entry.file, ...(entry.css || []), ...(entry.assets || [])]) {
      if (!chunkPath.test(name)) throw Error('Path bundle tidak valid: ' + name);
      names.add(name);
    }
  }
  return names;
}

function publicRelease(manifest) {
  if (!manifest?.[main] || !manifest[admin]) return null;
  const visited = new Set(), pending = [main];
  while (pending.length) {
    const key = pending.pop();
    if (visited.has(key)) continue;
    if (!manifest[key] || /(?:^|\/)(?:production-|admin-)/.test(key) || key === retained) return null;
    visited.add(key);
    pending.push(...(manifest[key].imports || []), ...(manifest[key].dynamicImports || []));
  }
  const entry = manifest[main].file;
  const assets = [...files([...visited].map(key => manifest[key]))].filter(name => name !== entry).sort();
  return {file: entry, assets};
}

// Rename complete files on the same filesystem. PHP sees the new manifest last.
function moveTree(source, destination, relative = '') {
  for (const entry of readdirSync(source, {withFileTypes:true})) {
    const path = relative ? relative + '/' + entry.name : entry.name;
    if (path === manifestPath) continue;
    const from = join(source, entry.name), to = join(destination, entry.name);
    if (entry.isDirectory()) {
      mkdirSync(to, {recursive:true});
      moveTree(from, to, path);
    } else {
      renameSync(from, to);
    }
  }
}

export function publishGameBuild(stage, live) {
  const nextFile = join(stage, manifestPath), liveFile = join(live, manifestPath);
  const next = JSON.parse(readFileSync(nextFile, 'utf8'));
  const active = publicRelease(next);
  if (!active) throw Error('Manifest publik belum lengkap.');
  const fresh = files(Object.values(next));
  for (const name of fresh) if (!existsSync(join(stage, name))) throw Error('Bundle hilang: ' + name);
  let prior = {}, priorFiles = new Set();
  if (existsSync(liveFile)) {
    // A damaged manifest has no usable graph to retain or safely retire.
    const contents = readFileSync(liveFile, 'utf8');
    try {
      prior = JSON.parse(contents);
      priorFiles = files(Object.values(prior));
    } catch { prior = {}; }
  }
  const previous = publicRelease(prior);
  if (previous) {
    // An identical rebuild must not evict the preceding playable release.
    const keep = JSON.stringify(active) === JSON.stringify(previous) ? prior[retained] : previous;
    if (keep && [...files([keep])].every(name => existsSync(join(live, name)))) next[retained] = keep;
  }
  writeFileSync(nextFile, JSON.stringify(next, null, 2) + '\n');
  mkdirSync(live, {recursive:true});
  moveTree(stage, live);
  renameSync(nextFile, liveFile);
  const serving = files(Object.values(next));
  for (const name of priorFiles) {
    if (!serving.has(name)) rmSync(join(live, name), {force:true});
  }
}

export function stagedGameBuild() {
  let stage, live;
  return {
    name: 'publish-complete-game-build',
    apply: 'build',
    config(config) {
      const root = resolve(config.root || '.');
      live = resolve(root, config.build?.outDir || 'assets/game');
      const cache = join(root, 'application/cache');
      mkdirSync(cache, {recursive:true});
      stage = mkdtempSync(join(cache, '.game-build-'));
      return {build:{outDir:stage}};
    },
    writeBundle() { publishGameBuild(stage, live); },
    closeBundle() { if (stage) rmSync(stage, {recursive:true, force:true}); },
  };
}
