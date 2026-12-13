<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: [Number, String],
    default: null,
  },
  ioList: {
    type: Array,
    default: () => [],
  },
  // 编辑时本设备已占用的 io id，允许继续选中
  ownIds: {
    type: Array,
    default: () => [],
  },
  label: {
    type: String,
    default: '引脚',
  },
  clearable: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['update:modelValue'])

const items = computed(() =>
  [...props.ioList]
    .sort((a, b) => Number(a.address ?? 0) - Number(b.address ?? 0))
    .map((io) => {
      const own = props.ownIds.includes(io.id)
      const used = Boolean(io.used)
      const usage = !used ? '' : own ? ' · 本设备占用' : ' · 已占用'
      return {
        title: `#${io.address} · ${io.feature || '未知'} · id=${io.id}${usage}`,
        value: io.id,
        props: {
          disabled: used && !own,
          subtitle: io.description || undefined,
        },
      }
    })
)
</script>

<template>
  <v-select
    :items="items"
    item-title="title"
    item-value="value"
    :label="label"
    :model-value="modelValue"
    :clearable="clearable"
    hint="提交的是 pi_io.id，不是物理引脚号 address"
    persistent-hint
    @update:model-value="emit('update:modelValue', $event)"
  ></v-select>
</template>
