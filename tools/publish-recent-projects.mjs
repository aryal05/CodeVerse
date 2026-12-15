// Dry run: node tools/publish-recent-projects.mjs
// Publish: node tools/publish-recent-projects.mjs --publish
// Uses the configured database for duplicate detection and the production
// project API for writes so the site's content cache is invalidated normally.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
require('@next/env').loadEnvConfig(root);
const { createClient } = require('@supabase/supabase-js');
const manifest = resolve(root, 'content/projects/recent-websites.json');
const projects = JSON.parse(await readFile(manifest, 'utf8'));
const publish = process.argv.includes('--publish');
const slugFilter = process.argv.find(value => value.startsWith('--slug='))?.slice(7);
const selectedProjects = slugFilter ? projects.filter(project => project.slug === slugFilter) : projects;
if (!selectedProjects.length) throw new Error('No matching project in manifest');
const site = 'https://codeversebuild.com';

async function request(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(60000) });
  const data = await response.json();
  if (!response.ok) throw new Error(`Request failed (${response.status}): ${data.error?.message || data.error || 'Unknown error'}`);
  return data;
}

async function upload(project) {
  const file = await readFile(resolve(root, `public/projects/${project.slug}.png`));
  const hash = createHash('sha256').update(file).digest('hex').slice(0, 12);
  const publicId = `${project.slug}-portfolio-${hash}`;
  if (project.image?.startsWith('https://res.cloudinary.com/') && project.image.endsWith(`/${publicId}.png`)) return project.image;
  const dimensions = await require('sharp')(file).metadata();
  const timestamp = String(Math.floor(Date.now() / 1000));
  const parameters = {
    folder: 'codeverse/projects',
    overwrite: 'false',
    public_id: publicId,
    timestamp,
  };
  const signatureInput = Object.keys(parameters).sort().map(key => `${key}=${parameters[key]}`).join('&');
  const form = new FormData();
  for (const [key, value] of Object.entries(parameters)) form.append(key, value);
  form.append('api_key', process.env.CLOUDINARY_API_KEY);
  form.append('signature', createHash('sha1').update(signatureInput + process.env.CLOUDINARY_API_SECRET).digest('hex'));
  form.append('file', new Blob([file], { type: 'image/png' }), `${project.slug}.png`);
  const result = await request(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: form });
  if (!result.secure_url || result.width !== dimensions.width || result.height !== dimensions.height) throw new Error('Unexpected uploaded thumbnail dimensions');
  return result.secure_url;
}

for (const project of selectedProjects) {
  await readFile(resolve(root, `public/projects/${project.slug}.png`));
  if (!project.title || !project.description || !project.full_description || !project.link) throw new Error('Incomplete project entry');
}

if (!publish) {
  console.log(JSON.stringify({ mode: 'dry-run', projects: selectedProjects }, null, 2));
} else {
  for (const key of ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']) {
    if (!process.env[key]) throw new Error(`Missing ${key}`);
  }
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const { data: existing, error } = await db.from('projects').select('id,slug,link');
  if (error) throw new Error(error.message);

  for (const project of selectedProjects) {
    const matches = existing.filter(row => row.slug === project.slug || row.link?.replace(/\/$/, '') === project.link.replace(/\/$/, ''));
    if (matches.length > 1) throw new Error(`Multiple existing records for ${project.slug}; resolve before publishing`);
    project.image = await upload(project);
    // Persist the uploaded URL before writing the record, allowing safe retries.
    await writeFile(manifest, JSON.stringify(projects, null, 2) + '\n');
    const match = matches[0];
    const result = await request(`${site}/api/projects${match ? `/${match.id}` : ''}`, {
      method: match ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project),
    });
    const { data: saved, error: readError } = await db.from('projects').select('id,slug,title,image,description,full_description,featured,link').eq('id', result.id).single();
    if (readError || !saved || saved.image !== project.image || saved.description !== project.description || saved.full_description !== project.full_description || !saved.featured) throw new Error(`Database verification failed for ${project.slug}`);
    console.log(JSON.stringify({ title: saved.title, id: saved.id, url: `${site}/portfolio/${saved.slug}`, image: saved.image }));
  }
}
