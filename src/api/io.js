import http from './http'

/** GET /io?driverBoard= */
export function listIo(driverBoard) {
  return http.get('/io', { params: driverBoard ? { driverBoard } : {} })
}
