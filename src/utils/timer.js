import { TIMER_DAY_LABELS } from '../constants/device'

export function defaultTimerRule() {
  return {
    enable: false,
    dayListForTimerTask: [],
    whatTime: '18:30:00',
    taskHopeState: true,
    taskDuration: 0,
    ignores: [],
  }
}

/** 后端接受 HH:mm[:ss]，统一补成 HH:mm:ss */
export function normalizeTime(value) {
  if (!value) return ''
  const text = String(value).trim()
  if (/^\d{1,2}:\d{2}$/.test(text)) return `${text}:00`
  return text
}

export function formatTimerDays(days) {
  if (!Array.isArray(days) || days.length === 0) return '未选择'
  return days.map((day) => TIMER_DAY_LABELS[day] || day).join('、')
}

export function formatDuration(ms) {
  const value = Number(ms) || 0
  if (value <= 0) return '不自动恢复'
  if (value % 60000 === 0) return `${value / 60000} 分钟`
  return `${value / 1000} 秒`
}

/** 短期定时的延迟展示；0 不是「不自动恢复」 */
export function formatDelay(ms) {
  const value = Math.max(0, Number(ms) || 0)
  if (value === 0) return '0 秒'
  if (value % 60000 === 0) return `${value / 60000} 分钟`
  return `${value / 1000} 秒`
}

export function formatTimeShort(value) {
  if (!value) return '--:--'
  return String(value).slice(0, 5)
}

export function formatRemaining(ms) {
  const totalSeconds = Math.max(0, Math.ceil(Number(ms) / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (n) => String(n).padStart(2, '0')
  if (hours > 0) return `${hours} 小时 ${pad(minutes)} 分`
  return `${pad(minutes)}:${pad(seconds)}`
}

export function validateTimerRule(rule) {
  if (!rule?.enable) return ''
  if (!Array.isArray(rule.dayListForTimerTask) || rule.dayListForTimerTask.length === 0) {
    return '启用长期定时至少选择一天'
  }
  if (!rule.whatTime) return '请选择长期定时的触发时间'
  const duration = Number(rule.taskDuration)
  if (!Number.isFinite(duration) || duration < 0) return '保持时长必须是非负整数'
  return ''
}

export function toTimerPayload(rule) {
  return {
    enable: Boolean(rule?.enable),
    dayListForTimerTask: Array.isArray(rule?.dayListForTimerTask)
      ? [...rule.dayListForTimerTask]
      : [],
    whatTime: normalizeTime(rule?.whatTime),
    taskHopeState: Boolean(rule?.taskHopeState),
    taskDuration: Math.max(0, Number(rule?.taskDuration) || 0),
  }
}

export function todayString() {
  const date = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
