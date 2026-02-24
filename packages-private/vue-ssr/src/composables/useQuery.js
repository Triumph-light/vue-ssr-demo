import { inject } from 'vue'

export const QUERY_SYMBOL = Symbol('query')

export function useQuery() {
  const query = inject(QUERY_SYMBOL)
  if (!query) {
    throw new Error('useQuery() is called without provider.')
  }
  return query
}
