<script setup>
import { ref, watch } from 'vue'
import { operateDevice } from '../../../api/device'
import message from '../../../plugins/message'

const props = defineProps({
  device: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['refresh'])

const open = ref(Boolean(props.device.open))
const pending = ref(false)

// 父组件重新拉取详情后同步状态
watch(
  () => props.device.open,
  (value) => {
    if (!pending.value) open.value = Boolean(value)
  }
)

async function onToggle(value) {
  const previous = !value
  open.value = value
  pending.value = true
  try {
    await operateDevice({ id: props.device.id, deviceOpen: value })
    message.success(value ? '已开启' : '已关闭')
    emit('refresh')
  } catch (error) {
    open.value = previous
    message.error(error.message || '操作失败')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <v-container>
    <v-row no-gutters align="center">
      <v-col cols="4" class="text-body-1">继电器状态：</v-col>
      <v-col cols="2" class="text-medium-emphasis">{{ open ? '开' : '关' }}</v-col>
      <v-col cols="6" class="d-flex align-center justify-end" style="height: 40px">
        <v-progress-circular v-if="pending" indeterminate size="20" class="mr-3" />
        <v-switch
          :model-value="open"
          :disabled="pending"
          color="primary"
          class="ma-0 pa-0"
          hide-details
          density="compact"
          @update:model-value="onToggle"
        ></v-switch>
      </v-col>
    </v-row>
  </v-container>
</template>
