import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const clientOut = path.join(__dirname, 'dist', 'client')
const serverEntry = path.join(__dirname, 'dist', 'server', 'entry-server.js')
const templatePath = path.join(clientOut, 'index.html')
const ssgManifestPath = path.join(__dirname, 'src', 'ssg-manifest.js')

function loadRoutesFromRouter() {
  const url = pathToFileURL(ssgManifestPath).href
  return import(url)
    .then(mod => {
      if (mod && typeof mod.listRoutesForSsg === 'function') {
        return mod.listRoutesForSsg()
      }
      return []
    })
    .catch(() => [])
}

function toUrlString(route) {
  if (typeof route === 'string') return route
  if (route && typeof route === 'object' && typeof route.path === 'string') {
    const u = new URL(route.path, 'http://localhost')
    if (route.query && typeof route.query === 'object') {
      Object.keys(route.query).forEach(k => {
        const v = route.query[k]
        if (v !== undefined && v !== null) u.searchParams.set(k, String(v))
      })
    }
    return u.pathname + u.search
  }
  return '/'
}

function outPathFor(url) {
  const u = new URL(url, 'http://localhost')
  const p = u.pathname
  if (p === '/' || p === '') return path.join(clientOut, 'index.html')
  return path.join(clientOut, p.replace(/^\//, ''), 'index.html')
}

Promise.all([
  readFile(templatePath, 'utf-8'),
  import(serverEntry),
  loadRoutesFromRouter(),
])
  .then(([template, server, routes]) => {
    const rs = Array.isArray(routes) && routes.length ? routes : ['/']
    const { render } = server
    const urls = rs.map(r => toUrlString(r))
    const uniqueUrls = Array.from(new Set(urls))
    const tasks = uniqueUrls.map(url =>
      render(url, false).then(rendered => {
        const html = template
          .replace('<!--app-head-->', rendered.head ?? '')
          .replace('<!--app-html-->', rendered.html ?? '')
          .replace('/*app-state*/{}', JSON.stringify(rendered.state ?? {}))
        const outPath = outPathFor(url)
        return mkdir(path.dirname(outPath), { recursive: true })
          .then(() => writeFile(outPath, html))
          .then(() => {
            console.info(`SSG generated: ${url} -> ${outPath}`)
          })
      }),
    )
    return Promise.all(tasks)
  })
  .catch(err => {
    console.error(err)
    process.exitCode = 1
  })
