import { Readable } from 'node:stream'
import { defineConfig, loadEnv } from 'vite'
import type { PreviewServer, ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import { makeHandler } from './server/handler.ts'
import deployment from './vercel.json' with { type: 'json' }

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ['ENABLE_GEMINI_', 'GEMINI_']), ...process.env }
  function gateway(server: ViteDevServer | PreviewServer) {
    const handle = makeHandler(env)
    server.middlewares.use('/api/analyze', async (req, res) => {
      const abort = new AbortController()
      res.once('close', () => abort.abort())
      const method = req.method ?? 'GET'
      try {
        const address = req.headers.host ?? 'localhost'
        const request = new Request('http://' + address + '/api/analyze', {
          method,
          headers: new Headers(req.headers as Record<string, string>),
          body: method === 'POST' ? Readable.toWeb(req) as ReadableStream<Uint8Array> : undefined,
          signal: abort.signal,
          ...method === 'POST' ? { duplex: 'half' } : {},
        })
        const response = await handle(request, req.socket.remoteAddress)
        res.writeHead(response.status, Object.fromEntries(response.headers))
        res.end(await response.text())
      } catch {
        if (!res.headersSent) res.writeHead(400)
        res.end()
      }
    })
  }
  return {
    preview: { headers: Object.fromEntries(deployment.headers[0]!.headers.map(({ key, value }) => [key, value])) },
    plugins: [react(), {
      name: 'lifebridge-local-gateway',
      configureServer: gateway,
      configurePreviewServer: gateway,
    }],
  }
})
