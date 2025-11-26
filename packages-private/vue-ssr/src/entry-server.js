/**
 * 指定确切的 server-renderer 包的地址
 */
import { renderToNodeStream, renderToString } from 'vue/server-renderer'
import { createApp } from './main'

/**
 * @param {string} _url
 */
export async function render(_url, isStreamSsr) {
  const { app } = createApp()

  // passing SSR context object which will be available via useSSRContext()
  // @vitejs/plugin-vue injects code into a component's setup() that registers
  // itself on ctx.modules. After the render, ctx.modules would contain all the
  // components that have been instantiated during this render call.
  const ctx = { url: _url }

  if (isStreamSsr) {
    // Prefer streaming renderer when available
    try {
      const stream = renderToNodeStream(app, ctx)
      // return a Node stream so server can pipe it into the response
      return { stream, head: ctx.head ?? '' }
    } catch (e) {
      // Fallback to string rendering if streaming not supported
      const html = await renderToString(app, ctx)
      return { html, head: ctx.head ?? '' }
    }
  } else {
    const html = await renderToString(app, ctx)
    return { html, head: ctx.head ?? '' }
  }
}
