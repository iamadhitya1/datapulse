import { cpSync, mkdirSync, rmSync, existsSync } from 'fs';
import { resolve } from 'path';

const ROOT   = resolve(process.cwd());
const DIST   = resolve(ROOT, 'dist');
const DEPLOY = resolve(ROOT, '..', 'datapulse-deploy');

if (!existsSync(DIST)) {
  console.error('❌  dist/ not found — run vite build first');
  process.exit(1);
}

if (existsSync(DEPLOY)) rmSync(DEPLOY, { recursive: true });
mkdirSync(DEPLOY, { recursive: true });

// Copy dist CONTENTS (not the folder itself)
cpSync(DIST, DEPLOY, { recursive: true });

// Copy api/ folder
const API_SRC = resolve(ROOT, 'api');
if (existsSync(API_SRC)) {
  cpSync(API_SRC, resolve(DEPLOY, 'api'), { recursive: true });
}

// Copy vercel.json
cpSync(resolve(ROOT, 'vercel.json'), resolve(DEPLOY, 'vercel.json'));

console.log(`✓  Copied to ${DEPLOY}`);
console.log('   Next: cd ../datapulse-deploy && vercel --prod');
