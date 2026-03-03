// message.js
import { createVNode, render } from 'vue'
import Message from './Message.vue'
import { app } from '../main'


function createMessage(text, type = 'info', timeout = 2000) {
  const container = document.createElement('div')
  document.body.appendChild(container)

  const vnode = createVNode(Message, { 
    text, 
    type,
    timeout 
  })

  vnode.appContext = app._context
  render(vnode, container)

  setTimeout(() => {
    render(null, container)
    document.body.removeChild(container)
  }, timeout + 500)
}

// 基础消息函数
function message(text, timeout) {
  return createMessage(text, 'info', timeout)
}

// 挂载方法到 message 函数上
message.success = (text, timeout = 2000) => createMessage(text, 'success', timeout)
message.warn = (text, timeout = 3000) => createMessage(text, 'warn', timeout)
message.error = (text, timeout = 4000) => createMessage(text, 'error', timeout)

// 命名导出（保持兼容）
export { message, message as success, message as warn, message as error }

// 🔥 默认导出 message 对象
export default message