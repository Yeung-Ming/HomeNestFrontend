import http from './http'

/** GET /device?pageNo=&pageSize= */
export function listDevices({ pageNo = 1, pageSize = 50 } = {}) {
  return http.get('/device', { params: { pageNo, pageSize } })
}

/** GET /device/{id} */
export function getDevice(id) {
  return http.get(`/device/${id}`)
}

/** GET /device/types */
export function listDeviceTypes() {
  return http.get('/device/types')
}

/** GET /device/{id}/timer */
export function getDeviceTimer(id) {
  return http.get(`/device/${id}/timer`)
}

/** PUT /device/{id}/timer：保存或停用长期定时 */
export function saveDeviceTimer(id, payload) {
  return http.put(`/device/${id}/timer`, payload)
}

/** POST /device/ignore/create_ignore */
export function createIgnore({ deviceId, ignoreDate }) {
  return http.post('/device/ignore/create_ignore', { deviceId, ignoreDate })
}

/** POST /device/ignore/remove_ignore */
export function removeIgnore({ deviceId }) {
  return http.post('/device/ignore/remove_ignore', { deviceId })
}

/** GET /device/{id}/temporary-tasks */
export function listTemporaryTasks(id) {
  return http.get(`/device/${id}/temporary-tasks`)
}

/** DELETE /device/{id}/temporary-tasks/{direction} */
export function cancelTemporaryTask(id, direction) {
  return http.delete(`/device/${id}/temporary-tasks/${direction}`)
}

/** POST /device：新增（不带 deviceId）或更新（带 deviceId） */
export function registerDevice(payload) {
  return http.post('/device', payload)
}

/** POST /device/operate；temporaryTask 映射为后端约定拼写 temporaySwitchTask */
export function operateDevice({ id, deviceOpen, temporaryTask }) {
  const body = { id, deviceOpen }
  if (temporaryTask) body.temporaySwitchTask = temporaryTask
  return http.post('/device/operate', body)
}
