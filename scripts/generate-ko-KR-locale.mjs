#!/usr/bin/env node
/**
 * Bootstrap / sync app/locales/ko-KR.json from en-US.json.
 *
 * - Keeps existing Korean translations when present
 * - Fills missing keys with English placeholders (so builds never miss keys)
 *
 * Usage: node scripts/generate-ko-KR-locale.mjs
 * Or:    pnpm run i18n:ko-kr
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const sourcePath = path.join(repoRoot, 'app/locales/en-US.json')
const targetPath = path.join(repoRoot, 'app/locales/ko-KR.json')

const source = JSON.parse(readFileSync(sourcePath, 'utf8'))
const existing = existsSync(targetPath)
  ? JSON.parse(readFileSync(targetPath, 'utf8'))
  : {}

const merged = {}
let reused = 0
let filled = 0

for (const [key, value] of Object.entries(source)) {
  const current = existing[key]
  if (typeof current === 'string' && current.trim() && current !== value) {
    merged[key] = current
    reused += 1
  } else if (typeof current === 'string' && current.trim()) {
    merged[key] = current
    reused += 1
  } else {
    merged[key] = value
    filled += 1
  }
}

writeFileSync(targetPath, `${JSON.stringify(merged, null, 2)}\n`, 'utf8')
console.log(
  `Synced ${targetPath} (${Object.keys(merged).length} keys, reused=${reused}, filledFromEn=${filled})`
)
