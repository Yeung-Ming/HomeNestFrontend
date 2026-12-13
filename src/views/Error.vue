<script setup>
import SvgIcon from '@jamescoyle/vue-icon'
import { mdiAlertCircleOutline } from '@mdi/js'

defineProps({
  device: {
    type: Object,
    default: null,
  },
})
</script>

<template>
  <v-container class="text-center pa-12">
    <svg-icon type="mdi" :path="mdiAlertCircleOutline" size="48" />
    <p class="text-body-1 mt-4">暂不支持的设备类型</p>
    <p class="text-caption text-medium-emphasis">
      当前后端只实现了 switch 类型<template v-if="device?.deviceType">（{{ device.deviceType }}）</template>。
    </p>
  </v-container>
</template>
