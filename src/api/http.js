import axios from 'axios'

/**
 * 业务错误：HTTP 正常返回但 success=false，或网络/超时错误。
 */
export class ApiError extends Error {
  constructor(message, code, payload) {
    super(message || '请求失败')
    this.name = 'ApiError'
    this.code = code
    this.payload = payload
  }
}

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/',
  timeout: Number(import.meta.env.VITE_API_TIMEOUT || 10000),
})

// 统一解包 {success, code, message, data}；页面只拿到 data 或 ApiError
http.interceptors.response.use(
  (response) => {
    const body = response.data
    if (body && typeof body === 'object' && Object.prototype.hasOwnProperty.call(body, 'success')) {
      if (!body.success) throw new ApiError(body.message, body.code, body)
      return body.data
    }
    return body
  },
  (error) => {
    if (error instanceof ApiError) return Promise.reject(error)

    const isTimeout =
      error.code === 'ECONNABORTED' || /timeout|超时/i.test(error.message || '')
    return Promise.reject(
      isTimeout
        ? new ApiError('设备未响应（请求超时）', 'TIMEOUT', error)
        : new ApiError('网络请求失败，请检查网络连接', 'NETWORK', error)
    )
  }
)

export default http
