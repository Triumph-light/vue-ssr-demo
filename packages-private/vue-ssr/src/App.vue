<template>
  <div>flag:{{ flag }} (Store ID: {{ storeId }})</div>
  <router-view />
</template>

<script>
import { testStore as useTestStore } from './store/test1'
import { mapState } from 'pinia'
import { useQuery } from './composables/useQuery'

export default {
  setup() {
    const query = useQuery()
    return { query }
  },
  async serverPrefetch() {
    // 1. 记录开始时间
    const start = Date.now()
    const { flag } = this.query
    console.log(`[${flag}] 1. serverPrefetch Start`)

    // 模拟耗时异步任务
    await new Promise(resolve => {
      setTimeout(() => {
        resolve()
      }, 1000) // 1秒延迟确保并发请求重叠
    })

    console.log(`[${flag}] 2. serverPrefetch Resume after 1000ms`)

    const store = useTestStore(this.$pinia)

    console.log(`[${flag}] 3. Got Store instance: ${store.__instanceId}`)
    console.log(`[${flag}] 4. Setting flag to: ${flag}`)

    store.setFlag(flag)
  },
  computed: {
    ...mapState(useTestStore, ['flag']),
    storeId() {
      // 为了在模板中显示 store ID
      const store = useTestStore(this.$pinia)
      return store.__instanceId
    }
  },
}
</script>
