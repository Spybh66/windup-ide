// Downloads the built runtime (apps/ide/public/runtime/) from a CI run of this fork, so `pnpm dev` works on a
// machine that cannot run `pnpm build:all` (Windows without WSL, a Chromebook, a lesson author's laptop).
//
// The runtime comes out of the `site` artifact that the CI build job uploads for pushes to master and, in a fork,
// for runs started by hand. It needs the
// GitHub CLI (`gh`), signed in to an account that can read the repository.
//
//   node scripts/fetch-runtime.mjs                 latest successful master build of the origin remote
//   node scripts/fetch-runtime.mjs --repo o/r      another repository
//   node scripts/fetch-runtime.mjs --run 123456    one CI run
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'apps', 'ide', 'public', 'runtime')
const TMP = path.join(ROOT, '.cache', 'fetch-runtime')

/** Reads `--name value` options. */
export function parseArgs(argv) {
  const options = {}
  for (let i = 0; i < argv.length; i++) {
    const match = /^--(repo|run)$/.exec(argv[i])
    if (!match || argv[i + 1] === undefined) throw new Error(`usage: fetch-runtime.mjs [--repo owner/name] [--run id]`)
    options[match[1]] = argv[++i]
  }
  return options
}

/** owner/name of a GitHub remote URL, or undefined. */
export function repoOfRemote(url) {
  return /github\.com[:/]([^/\s]+\/[^/\s]+?)(?:\.git)?\/?$/.exec(url.trim())?.[1]
}

const gh = (args) => execFileSync('gh', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })

function latestRun(repo) {
  const runs = JSON.parse(
    gh(['run', 'list', '--repo', repo, '--workflow', 'ci.yml', '--branch', 'master', '--event', 'push', '--status', 'success', '--limit', '1', '--json', 'databaseId,headSha'])
  )
  if (!runs.length) throw new Error(`${repo} has no successful CI run for a push to master`)
  return String(runs[0].databaseId)
}

function main() {
  const options = parseArgs(process.argv.slice(2))
  const repo = options.repo ?? repoOfRemote(execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: ROOT, encoding: 'utf8' }))
  if (!repo) throw new Error('the origin remote is not a GitHub repository, pass --repo owner/name')
  const run = options.run ?? latestRun(repo)

  fs.rmSync(TMP, { recursive: true, force: true })
  fs.mkdirSync(TMP, { recursive: true })
  console.log(`downloading the site artifact of ${repo} run ${run}`)
  try {
    gh(['run', 'download', run, '--repo', repo, '--name', 'site', '--dir', TMP])
  } catch {
    throw new Error(`run ${run} has no site artifact. CI keeps it for a short time: run CI on master again, then retry`)
  }
  const runtime = path.join(TMP, 'runtime')
  if (!fs.existsSync(runtime)) throw new Error('the site artifact has no runtime folder')

  fs.rmSync(OUT, { recursive: true, force: true })
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.renameSync(runtime, OUT)
  fs.rmSync(TMP, { recursive: true, force: true })
  console.log(`runtime is in ${path.relative(ROOT, OUT)}. Start the IDE with pnpm dev`)
}

if (import.meta.filename === path.resolve(process.argv[1] ?? '')) {
  try {
    main()
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }
}
