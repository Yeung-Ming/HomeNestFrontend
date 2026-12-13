<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { mdiClose, mdiTimerOutline } from '@mdi/js'
import SvgIcon from '@jamescoyle/vue-icon'
import DurationInput from './DurationInput.vue'
import message from '../../plugins/message'
import { cancelTemporaryTask, operateDevice } from '../../api/device'
import { formatDelay, formatRemaining } from '../../utils/timer'

const props = defineProps({
  deviceId: {
    type: Number,
    required: true,
  },
  deviceOpen: {
    type: Boolean,
    default: false,
  },
  tasks: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['refresh'])

const target = ref(!props.deviceOpen)
const delayMs = ref(30 * 60 * 1000)
const submitting = ref(false)
const canceling = ref('')
const now = ref(Date.now())

const quickOptions = [
  { label: '5 分钟', value: 5 * 60 * 1000 },
  { label: '10 分钟', value: 10 * 60 * 1000 },
  { label: '30 分钟', value: 30 * 60 * 1000 },
  { label: '60 分钟', value: 60 * 60 * 1000 },
]

const hopeItems = [
  { title: '到点开启', value: true },
  { title: '到点关闭', value: false },
]

const notifiedTasks = new Map()
let ticker = null

watch(
  () => props.deviceOpen,
  (value) => {
    target.value = !value
  }
)

onMounted(() => {
  ticker = setInterval(() => {
    now.value = Date.now()
    const activeKeys = new Set()
    for (const task of props.tasks) {
      const key = `${task.direction}:${task.fireAt}`
      activeKeys.add(key)
      if (remainingOf(task) > 0) continue
      const last = notifiedTasks.get(key) || 0
      // 到点后可能还在后端列表里停留一小段时间，隔几秒再刷新一次
      if (now.value - last > 3000) {
        notifiedTasks.set(key, now.value)
        emit('refresh')
      }
    }
    for (const key of notifiedTasks.keys()) {
      if (!activeKeys.has(key)) notifiedTasks.delete(key)
    }
  }, 1000)
})

onBeforeUnmount(() => {
  if (ticker) clearInterval(ticker)
  ticker = null
})

function remainingOf(task) {
  if (!task) return 0
  const fireAt = Date.parse(task.fireAt)
  if (Number.isFinite(fireAt)) return Math.max(0, fireAt - now.value)
  return Math.max(0, Number(task.remainingMs) || 0)
}

function formatFireAt(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '--:--'
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

function maxDurationText() {
  return formatDelay(delayMs.value)
}

async function submit() {
  const delay = Number(delayMs.value)
  if (!Number.isFinite(delay) || delay <= 0) {
    message.warn('延迟必须大于 0')
    return
  }

  submitting.value = true
  try {
    await operateDevice({
      id: props.deviceId,
      deviceOpen: props.deviceOpen,
      temporaryTask: {
        hopeSwitchStatus: target.value,
        hopeHowLongChangeStatus: delay,
      },
    })
    message.success(`已安排在 ${formatDelay(delay)} 后${target.value ? '开启' : '关闭'}`)
    emit('refresh')
  } catch (error) {
    message.error(error.message || '安排短期定时失败')
  } finally {
    submitting.value = false
  }
}

async function cancel(task) {
  canceling.value = `${task.direction}:${task.fireAt}`
  try {
    await cancelTemporaryTask(props.deviceId, task.direction)
    message.success('已取消短期定时')
    emit('refresh')
  } catch (error) {
    message.error(error.message || '取消短期定时失败')
  } finally {
    canceling.value = ''
  }
}

const activeTasks = computed(() => props.tasks || [])
</script>

<template>
  <v-card class="mt-4" elevation="2">
    <v-card-title class="d-flex align-center">
      <svg-icon type="mdi" :path="mdiTimerOutline" class="mr-2" />
      <span class="text-subtitle-1">短期定时</span>
    </v-card-title>

    <v-card-text>
      <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
        <div class="d-flex align-center justify-space-between flex-wrap ga-2">
          <span>{{ error }}</span>
          <v-btn variant="text" size="small" @click="emit('refresh')">重试</v-btn>
        </div>
      </v-alert>

      <div v-if="loading" class="d-flex justify-center pa-4">
        <v-progress-circular indeterminate color="teal" />
      </div>

      <template v-else>
        <p class="text-caption text-medium-emphasis mb-3">
          设置后当前状态不变，到点只切换一次。
        </p>

        <v-select
          v-model="target"
          :items="hopeItems"
          item-title="title"
          item-value="value"
          label="到点状态"
          variant="outlined"
          density="comfortable"
          class="mb-3"
          :disabled="submitting"
        />

        <DurationInput
          v-model="delayMs"
          label="延迟"
          hint="例如当前开着，设置「30 分钟」+「到点关闭」，30 分钟后会自动关闭"
          :disabled="submitting"
        />

        <div class="d-flex flex-wrap ga-2 mt-3">
          <v-chip
            v-for="option in quickOptions"
            :key="option.value"
            size="small"
            :color="Number(delayMs) === option.value ? 'teal' : undefined"
            :variant="Number(delayMs) === option.value ? 'flat' : 'tonal'"
            @click="delayMs = option.value"
          >
            {{ option.label }}
          </v-chip>
        </div>

        <v-btn
          class="mt-4"
          color="teal"
          variant="flat"
          block
          :loading="submitting"
          @click="submit"
        >
          {{ maxDurationText() }}后{{ target ? '开启' : '关闭' }}
        </v-btn>

        <v-divider class="my-4" />

        <div class="text-subtitle-2 mb-2">待执行任务</div>
        <div v-if="activeTasks.length === 0" class="text-body-2 text-medium-emphasis">
          暂无待执行任务
        </div>
        <v-list v-else density="compact" bg-color="transparent" class="pa-0">
          <v-list-item
            v-for="task in activeTasks"
            :key="`${task.direction}:${task.fireAt}`"
            class="px-0"
          >
            <v-list-item-title class="text-body-2">
              {{ formatRemaining(remainingOf(task)) }} 后{{ task.hopeSwitchStatus ? '开启' : '关闭' }}
            </v-list-item-title>
            <v-list-item-subtitle class="text-caption">
              预计 {{ formatFireAt(task.fireAt) }}
            </v-list-item-subtitle>
            <template #append>
              <v-btn
                size="small"
                variant="text"
                color="error"
                :loading="canceling === `${task.direction}:${task.fireAt}`"
                @click="cancel(task)"
              >
                <svg-icon type="mdi" :path="mdiClose" class="mr-1" />取消
              </v-btn>
            </template>
          </v-list-item>
        </v-list>
        <div class="text-caption text-medium-emphasis mt-2">
          短期任务只在内存中，服务重启后会丢失；同一方向的新任务会替换旧任务。
        </div>
      </template>
    </v-card-text>
  </v-card>
</template>
