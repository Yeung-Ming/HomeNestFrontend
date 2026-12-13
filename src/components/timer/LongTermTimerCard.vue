<script setup>
import { computed, ref } from 'vue'
import { mdiClockOutline, mdiPencil, mdiRefresh, mdiTimerOff } from '@mdi/js'
import SvgIcon from '@jamescoyle/vue-icon'
import TimerRuleForm from './TimerRuleForm.vue'
import TimerDisableDialog from './TimerDisableDialog.vue'
import message from '../../plugins/message'
import {
  createIgnore,
  removeIgnore,
  saveDeviceTimer,
} from '../../api/device'
import {
  defaultTimerRule,
  formatDuration,
  formatTimeShort,
  formatTimerDays,
  toTimerPayload,
  todayString,
  validateTimerRule,
} from '../../utils/timer'

const props = defineProps({
  deviceId: {
    type: Number,
    required: true,
  },
  deviceName: {
    type: String,
    default: '',
  },
  timer: {
    type: Object,
    default: null,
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

const editOpen = ref(false)
const disableOpen = ref(false)
const saving = ref(false)
const formError = ref('')
const form = ref(defaultTimerRule())

const enabled = computed(() => Boolean(props.timer?.enable))
const ignores = computed(() => props.timer?.ignores || [])

const summary = computed(() => {
  if (!enabled.value) return null
  return {
    days: formatTimerDays(props.timer.dayListForTimerTask),
    time: formatTimeShort(props.timer.whatTime),
    state: props.timer.taskHopeState ? '开启' : '关闭',
    duration: formatDuration(props.timer.taskDuration),
  }
})

function openEdit() {
  const base = props.timer || defaultTimerRule()
  form.value = {
    ...defaultTimerRule(),
    ...base,
    dayListForTimerTask: Array.isArray(base.dayListForTimerTask)
      ? [...base.dayListForTimerTask]
      : [],
    enable: true,
  }
  formError.value = ''
  editOpen.value = true
}

async function saveEdit() {
  if (!form.value.enable && enabled.value) {
    // 已启用规则改为关闭：交给确认弹窗处理
    editOpen.value = false
    disableOpen.value = true
    return
  }

  formError.value = validateTimerRule(form.value)
  if (formError.value) {
    message.warn(formError.value)
    return
  }

  saving.value = true
  try {
    await saveDeviceTimer(props.deviceId, toTimerPayload(form.value))
    message.success(form.value.enable ? '长期定时已保存' : '长期定时已关闭')
    editOpen.value = false
    emit('refresh')
  } catch (error) {
    formError.value = error.message || '保存长期定时失败'
    message.error(formError.value)
  } finally {
    saving.value = false
  }
}

async function handleIgnore() {
  try {
    await createIgnore({
      deviceId: props.deviceId,
      ignoreDate: todayString(),
    })
    message.success('已设置跳过下一次触发')
    emit('refresh')
  } catch (error) {
    message.error(error.message || '设置忽略失败')
  }
}

async function handleDisable() {
  try {
    await saveDeviceTimer(props.deviceId, { enable: false })
    message.success('长期定时已关闭')
    emit('refresh')
  } catch (error) {
    message.error(error.message || '关闭长期定时失败')
  }
}

async function undoIgnore() {
  try {
    await removeIgnore({ deviceId: props.deviceId })
    message.success('已取消忽略')
    emit('refresh')
  } catch (error) {
    message.error(error.message || '取消忽略失败')
  }
}
</script>

<template>
  <v-card class="mt-4" elevation="2">
    <v-card-title class="d-flex align-center">
      <svg-icon type="mdi" :path="mdiClockOutline" class="mr-2" />
      <span class="text-subtitle-1">长期定时</span>
      <v-spacer />
      <v-btn
        v-if="enabled"
        size="small"
        variant="text"
        color="teal"
        @click="openEdit"
      >
        <svg-icon type="mdi" :path="mdiPencil" class="mr-1" />编辑规则
      </v-btn>
      <v-btn
        v-else
        size="small"
        color="teal"
        variant="flat"
        @click="openEdit"
      >
        设置规则
      </v-btn>
    </v-card-title>

    <v-card-text>
      <div v-if="loading" class="d-flex justify-center pa-4">
        <v-progress-circular indeterminate color="teal" />
      </div>

      <v-alert v-else-if="error" type="error" variant="tonal">
        <div class="d-flex align-center justify-space-between flex-wrap ga-2">
          <span>{{ error }}</span>
          <v-btn variant="text" size="small" @click="emit('refresh')">
            <svg-icon type="mdi" :path="mdiRefresh" class="mr-1" />重试
          </v-btn>
        </div>
      </v-alert>

      <template v-else-if="summary">
        <div class="text-body-2 mb-1">
          <strong>已启用</strong>
          · 每周 {{ summary.days }} · {{ summary.time }} {{ summary.state }}
        </div>
        <div class="text-caption text-medium-emphasis">
          保持时长：{{ summary.duration }}
        </div>

        <v-alert
          v-if="ignores.length"
          type="info"
          variant="tonal"
          density="compact"
          class="mt-3"
        >
          <div class="d-flex align-center justify-space-between flex-wrap ga-2">
            <span>已设置跳过下一次触发</span>
            <v-btn size="small" variant="text" color="teal" @click="undoIgnore">
              取消忽略
            </v-btn>
          </div>
        </v-alert>

        <div class="d-flex justify-end mt-3">
          <v-btn
            size="small"
            variant="text"
            color="error"
            @click="disableOpen = true"
          >
            <svg-icon type="mdi" :path="mdiTimerOff" class="mr-1" />关闭定时
          </v-btn>
        </div>
      </template>

      <div v-else class="text-body-2 text-medium-emphasis">
        未设置长期定时。设置后设备会按选择的星期和时间自动切换。
      </div>
    </v-card-text>

    <v-dialog v-model="editOpen" max-width="560" persistent>
      <v-card>
        <v-card-title class="text-subtitle-1">长期定时设置</v-card-title>
        <v-card-text>
          <TimerRuleForm v-model="form" :disabled="saving" />
          <v-alert v-if="formError" type="error" variant="tonal" class="mt-3">
            {{ formError }}
          </v-alert>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" :disabled="saving" @click="editOpen = false">取消</v-btn>
          <v-btn color="teal" variant="flat" :loading="saving" @click="saveEdit">保存</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <TimerDisableDialog
      v-model="disableOpen"
      :device-name="deviceName"
      @ignore="handleIgnore"
      @disable="handleDisable"
    />
  </v-card>
</template>
