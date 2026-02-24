import {
  createMemoryHistory,
  createWebHistory,
  createRouter as _createRouter,
} from 'vue-router'

export const routes = [
  { path: '/', name: 'home', component: () => import('./pages/Home.vue') },
  {
    path: '/about',
    name: 'about',
    component: () => import('./pages/About.vue'),
  },
  {
    path: '/posts/:id',
    name: 'post',
    component: () => import('./pages/Post.vue'),
  },
  {
    path: '/search',
    name: 'search',
    component: () => import('./pages/Search.vue'),
  },
]

export function createRouter(isServer) {
  const history = isServer ? createMemoryHistory() : createWebHistory()
  return _createRouter({
    history,
    routes,
  })
}
