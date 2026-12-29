import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const repoRoot = join(__dirname, '..')
const packagesDir = join(repoRoot, 'packages')
const logDir = join(__dirname, 'log')

const packages = readdirSync(packagesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

for (const name of packages) {
  const source = join(packagesDir, name, 'CHANGELOG.md')
  if (!existsSync(source)) continue
  const targetDir = join(logDir, name)
  mkdirSync(targetDir, { recursive: true })
  copyFileSync(source, join(targetDir, 'CHANGELOG.md'))
  console.log(`[sync-changelogs] ${name}/CHANGELOG.md -> docs/log/${name}/CHANGELOG.md`)
}
