import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(process.cwd())
const css = readFileSync(resolve(root, 'dist/assets/index-CnUIhRSu.css'), 'utf8')
const js = readFileSync(resolve(root, 'dist/assets/index-Bu316Uwj.js'), 'utf8')
const outputDir = resolve(root, 'outputs')
mkdirSync(outputDir, { recursive: true })

const html = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#f3f5f4" />
    <title>CRM для digital-агентства</title>
    <style>${css}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>${js}</script>
  </body>
</html>`

writeFileSync(resolve(outputDir, 'agency-crm-standalone.html'), html, 'utf8')
console.log(resolve(outputDir, 'agency-crm-standalone.html'))
