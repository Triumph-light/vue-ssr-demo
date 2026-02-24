// 简单的并发请求测试脚本
import http from 'http'

const runRequest = (name, delay) => {
  return new Promise(resolve => {
    setTimeout(() => {
      console.log(`Sending Request: ${name}`)
      http
        .get(`http://localhost:5173/?flag=${name}`, res => {
          let data = ''
          res.on('data', chunk => (data += chunk))
          res.on('end', () => {
            // 提取 HTML 中的 flag 内容
            // 假设 HTML 格式是 flag:REQ1 (Store ID: 1)
            const match = data.match(/flag:(.*?) \(Store ID: (\d+)\)/)
            if (match) {
              console.log(
                `Response ${name}: Got flag="${match[1].trim()}", StoreID=${match[2]}`,
              )
              resolve({ name, result: match[1].trim(), storeId: match[2] })
            } else {
              console.log(
                `Response ${name}: Could not parse output. Raw partial: ${data.slice(0, 100)}...`,
              )
              resolve({ name, error: true })
            }
          })
        })
        .on('error', e => console.error(e))
    }, delay)
  })
}

async function test() {
  console.log('Starting concurrent requests...')
  // 发送两个请求，间隔很短，确保第一个请求还在 await setTimeout 时，第二个请求已经开始并设置了 activePinia
  const p1 = runRequest('REQ_A', 0)
  const p2 = runRequest('REQ_B', 200) // 200ms 后发送 B，此时 A 还在 sleep (1000ms)

  const results = await Promise.all([p1, p2])

  console.log('\n--- Result Analysis ---')
  results.forEach(r => {
    if (r.result === r.name) {
      console.log(`✅ ${r.name} is correct.`)
    } else {
      console.log(
        `❌ ${r.name} is WRONG! Expected ${r.name}, got ${r.result}. (Pollution detected)`,
      )
    }
  })
}

test()
