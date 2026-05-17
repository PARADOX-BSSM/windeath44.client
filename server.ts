import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const isProd = process.env.NODE_ENV === 'production'
const PORT = process.env.PORT ?? 5174

async function createHandler() {
  if (isProd) {
    const { render } = await import('./dist/server/entry-server.js')
    const template = readFileSync(resolve(__dirname, 'dist/client/index.html'), 'utf-8')
    return { render, template, vite: null }
  }

  const { createServer: createViteServer } = await import('vite')
  const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'custom' })
  return { render: null, template: null, vite }
}

async function main() {
  const { render: prodRender, template: prodTemplate, vite } = await createHandler()

  const server = createServer((req, res) => {
    const handle = async () => {
      const url = req.url ?? '/'

      let render = prodRender
      let template = prodTemplate

      if (vite) {
        template = readFileSync(resolve(__dirname, 'index.html'), 'utf-8')
        template = await vite.transformIndexHtml(url, template)
        ;({ render } = await vite.ssrLoadModule('/src/entry-server.tsx'))
      }

      const { html: appHtml, headScripts } = render({ version: 1 }, url)

      const finalHtml = template
        .replace('<!--ssr-head-->', headScripts)
        .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)

      res.writeHead(200, { 'Content-Type': 'text/html' })
      res.end(finalHtml)
    }

    if (vite) {
      vite.middlewares.handle(req, res, () =>
        handle().catch((err) => {
          vite.ssrFixStacktrace(err)
          console.error(err)
          res.writeHead(500)
          res.end(err.message)
        }),
      )
    } else {
      handle().catch((err) => {
        console.error(err)
        res.writeHead(500)
        res.end(err.message)
      })
    }
  })

  server.listen(PORT, () => {
    console.log(`SSR server (${isProd ? 'prod' : 'dev'}): http://localhost:${PORT}`)
  })
}

main()
