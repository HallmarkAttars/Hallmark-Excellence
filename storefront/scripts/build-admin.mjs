import { existsSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

const storefrontDir = process.cwd()
const adminDir = resolve(storefrontDir, '..', 'admin')
const outDir = resolve(storefrontDir, 'dist', 'admin-assets')
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'

function run(args, cwd, env = process.env) {
  const result = spawnSync(npm, args, {
    cwd,
    env,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (result.error) {
    console.error(result.error)
    process.exit(1)
  }
  if (result.status !== 0) process.exit(result.status ?? 1)
}

if (!existsSync(resolve(adminDir, 'node_modules', 'vite'))) {
  run(['ci', '--include=dev', '--no-audit', '--no-fund'], adminDir, {
    ...process.env,
    NODE_ENV: 'development',
  })
}

run(
  [
    'run',
    'build',
    '--',
    '--base=/admin-assets/',
    `--outDir=${outDir}`,
    '--emptyOutDir',
  ],
  adminDir,
  { ...process.env, NODE_ENV: 'production' }
)

for (const name of ['_headers', '_redirects']) {
  const file = resolve(outDir, name)
  if (existsSync(file)) rmSync(file)
}
