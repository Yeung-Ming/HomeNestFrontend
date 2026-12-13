<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: [Number, String],
    default: 0,
  },
  label: {
    type: String,
    default: '保持时长',
  },
  hint: {
    type: String,
    default: '',
  },
  min: {
    type: Number,
    default: 0,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const unit = ref('minutes')
const amount = ref(0)
let syncing = false

const unitItems = [
  { title: '秒', value: 'seconds' },
  { title: '分钟', value: 'minutes' },
]

function toMs(value) {
  const number = Number(value)
  if (!Number.isFinite(number) || number < 0) return 0
  return Math.round(number * (unit.value === 'minutes' ? 60000 : 1000))
}

function fromMs(value) {
  const ms = Math.max(0, Number(value) || 0)
  if (ms > 0 && ms % 60000 === 0) {
    unit.value = 'minutes'
    return ms / 60000
  }
  if (ms > 0 && ms % 1000 === 0) {
    unit.value = 'seconds'
    return ms / 1000
  }
  unit.value = 'minutes'
  return ms / 60000
}

watch(
  () => props.modelValue,
  (value) => {
    if (syncing) return
    const next = fromMs(value)
    if (Number(amount.value) !== Number(next)) amount.value = next
  },
  { immediate: true }
)

watch([amount, unit], () => {
  syncing = true
  emit('update:modelValue', toMs(amount.value))
  requestAnimationFrame(() => {
    syncing = false
  })
})
</script>

<template>
  <v-row dense align="start">
    <v-col cols="8">
      <v-text-field
        v-model="amount"
        :label="label"
        type="number"
        :min="min"
        step="1"
        variant="outlined"
        density="comfortable"
        hide-details
        :disabled="disabled"
      />
    </v-col>
    <v-col cols="4">
      <v-select
        v-model="unit"
        :items="unitItems"
        variant="outlined"
        density="comfortable"
        hide-details
        :disabled="disabled"
      />
    </v-col>
  </v-row>
  <div v-if="hint" class="text-caption text-medium-emphasis mt-1">{{ hint }}</div>
</template>
