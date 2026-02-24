import { defineStore } from 'pinia'

let instanceCount = 0

export const testStore = defineStore('test', {
  state: () => ({
    flag: null,
    // 添加实例 ID 用于调试
    __instanceId: ++instanceCount,
  }),
  actions: {
    setFlag(payload) {
      this.flag = payload
    },
  },
})
