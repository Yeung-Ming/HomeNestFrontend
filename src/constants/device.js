export const DEVICE_TYPE_SWITCH = 'switch'

export const DEVICE_TYPE_OPTIONS = [
  { title: '普通开关（switch）', value: DEVICE_TYPE_SWITCH },
]

export const DEVICE_TYPE_LABELS = {
  switch: '普通开关',
}

export const TRIGGER_METHOD_OPTIONS = [
  { title: '高电平触发（Height）', value: 'Height' },
  { title: '低电平触发（Low）', value: 'Low' },
]

export const TRIGGER_METHOD_LABELS = {
  Height: '高电平触发',
  Low: '低电平触发',
}

export const TIMER_DAY_OPTIONS = [
  { title: '周一', value: 'MONDAY' },
  { title: '周二', value: 'TUESDAY' },
  { title: '周三', value: 'WEDNESDAY' },
  { title: '周四', value: 'THURSDAY' },
  { title: '周五', value: 'FRIDAY' },
  { title: '周六', value: 'SATURDAY' },
  { title: '周日', value: 'SUNDAY' },
]

export const TIMER_DAY_LABELS = Object.fromEntries(
  TIMER_DAY_OPTIONS.map((item) => [item.value, item.title])
)
