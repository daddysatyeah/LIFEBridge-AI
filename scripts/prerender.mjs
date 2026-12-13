import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

// Render the same empty draft that the browser hydrates. No user evidence enters the build.
const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false },
  appType: 'custom',
})
try {
  const { default: App } = await server.ssrLoadModule('/src/App.tsx')
  const path = new URL('../dist/index.html', import.meta.url)
  const html = await readFile(path, 'utf8')
  const marker = '<div id="root"></div>'
  if (!html.includes(marker)) throw new Error('Missing application root in production HTML')
  await writeFile(path, html.replace(marker, () => '<div id="root">' + renderToString(createElement(App)) + '</div>'))
} finally {
  await server.close()
}
