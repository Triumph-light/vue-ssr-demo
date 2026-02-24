import { routes } from './router'

export function listRoutesForSsg() {
  const staticPaths = routes
    .filter(r => !/:(\w+)/.test(r.path))
    .map(r => r.path)
  const dynamicRoutes = routes.filter(r => /:(\w+)/.test(r.path))
  const promises = dynamicRoutes.map(r => {
    const name = r.name || r.path
    return getParamsForRoute(name).then(paramsList => {
      return paramsList.map(params => fillParams(r.path, params))
    })
  })
  return Promise.all(promises).then(groups => {
    const expanded = groups.flat()
    return Array.from(new Set([...staticPaths, ...expanded]))
  })
}

function fillParams(pattern, params) {
  return pattern.replace(/:(\w+)/g, (_, k) => encodeURIComponent(params[k]))
}

function getParamsForRoute(name) {
  if (name === 'post') {
    return Promise.resolve([{ id: '42' }])
  }
  return Promise.resolve([])
}
