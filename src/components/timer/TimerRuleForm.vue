<script setup>
import { reactive, watch } from 'vue'
import { TIMER_DAY_OPTIONS } from '../../constants/device'
import DurationInput from './DurationInput.vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const form = reactive({
  enable: false,
  dayListForTimerTask: [],
  whatTime: '18:30:00',
  taskHopeState: true,
  taskDuration: 0,
})

const hopeItems = [
  { title: '到点开启', value: true },
  { title: '到点关闭', value: false },
]

let syncing = false

function apply(value) {
  form.enable = Boolean(value?.enable)
  form.dayListForTimerTask = Array.isArray(value?.dayListForTimerTask)
    ? [...value.dayListForTimerTask]
    : []
  form.whatTime = value?.whatTime || '18:30:00'
  form.taskHopeState = value?.taskHopeState ?? true
  form.taskDuration = Number(value?.taskDuration) || 0
}

watch(
  () => props.modelValue,
  (value) => {
    if (syncing) return
    apply(value)
  },
  { immediate: true, deep: true }
)

watch(
  form,
  () => {
    syncing = true
    emit('update:modelValue', {
      ...form,
      dayListForTimerTask: [...form.dayListForTimerTask],
    })
    requestAnimationFrame(() => {
      syncing = false
    })
  },
  { deep: true }
)
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-2">
      <span class="text-subtitle-1">长期定时</span>
      <v-switch
        v-model="form.enable"
        color="teal"
        density="compact"
        hide-details
        :disabled="disabled"
        :label="form.enable ? '已启用' : '未启用'"
      />
    </div>

    <v-expand-transition>
      <div v-if="form.enable">
        <div class="text-body-2 mb-2">重复星期</div>
        <v-chip-group
          v-model="form.dayListForTimerTask"
          multiple
          column
          class="mb-4"
        >
          <v-chip
            v-for="day in TIMER_DAY_OPTIONS"
            :key="day.value"
            :value="day.value"
            filter
            size="small"
            :disabled="disabled"
          >
            {{ day.title }}
          </v-chip>
        </v-chip-group>

        <v-text-field
          v-model="form.whatTime"
          label="触发时间"
          type="time"
          step="1"
          variant="outlined"
          density="comfortable"
          class="mb-4"
          :disabled="disabled"
          hint="精确到秒；只选到分钟也可以"
          persistent-hint
        />

        <v-select
          v-model="form.taskHopeState"
          :items="hopeItems"
          item-title="title"
          item-value="value"
          label="到点状态"
          variant="outlined"
          density="comfortable"
          class="mb-4"
          :disabled="disabled"
        />

        <DurationInput
          v-model="form.taskDuration"
          label="保持时长"
          hint="0 表示不自动恢复；大于 0 时，到点切换后保持该时长再恢复原状态"
          :disabled="disabled"
        />
      </div>
    </v-expand-transition>

    <div v-if="!form.enable" class="text-caption text-medium-emphasis">
      关闭后不会触发长期定时；已有规则会保留，可在详情页重新启用。
    </div>
  </div>
</template>
