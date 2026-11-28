import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(process.cwd())
const assetDir = resolve(root, 'dist/assets')
const cssFile = readdirSync(assetDir).find((file) => file.endsWith('.css'))
const jsFile = readdirSync(assetDir).find((file) => file.endsWith('.js'))
if (!cssFile || !jsFile) throw new Error('Build assets not found in dist/assets')
const css = readFileSync(resolve(assetDir, cssFile), 'utf8')
const js = readFileSync(resolve(assetDir, jsFile), 'utf8')
const outputDir = resolve(root, 'outputs')
mkdirSync(outputDir, { recursive: true })

const html = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#f3f5f4" />
    <title>CRM для digital-агентства в Казахстане</title>
    <style>${css}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>${js}</script>
  </body>
</html>`

writeFileSync(resolve(outputDir, 'agency-crm-standalone.html'), html, 'utf8')
console.log(resolve(outputDir, 'agency-crm-standalone.html'))
