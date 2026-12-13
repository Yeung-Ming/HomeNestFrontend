<script setup>
import SvgIcon from '@jamescoyle/vue-icon'
import { mdiDevices } from '@mdi/js'
import { computed } from 'vue'

const props = defineProps({
  device: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['click'])

const icon = computed(() => {
  const map = {
    switch: '/switch.png',
    speeder: '/Speeder.png',
  }
  return map[props.device.deviceType] || ''
})

const typeLabel = computed(() => {
  const map = {
    switch: '开关',
    speeder: '调速',
  }
  return map[props.device.deviceType] || props.device.deviceType || '未知类型'
})

const handleClick = () => {
  emit('click', props.device)
}
</script>

<template>
  <v-card
    class="device-inner-card"
    elevation="4"
    style="cursor: pointer"
    @click="handleClick"
  >
    <v-container>
      <v-row no-gutters align="center">
        <v-col cols="2" class="d-flex align-center">
          <v-avatar v-if="icon" rounded="0" :image="icon" size="30"></v-avatar>
          <svg-icon v-else type="mdi" :path="mdiDevices" size="30" />
        </v-col>

        <v-col cols="6">
          <div class="text-body-1">{{ device.name }}</div>
          <div class="text-caption text-medium-emphasis">{{ typeLabel }}</div>
        </v-col>

        <v-col cols="4" class="d-flex justify-end">
          <v-chip
            size="small"
            variant="flat"
            :color="device.open ? 'green' : 'grey'"
          >
            {{ device.open ? '开' : '关' }}
          </v-chip>
        </v-col>
      </v-row>
    </v-container>
  </v-card>
</template>

<style scoped>
.device-inner-card {
  border: 2px solid rgba(0, 0, 0, 0.15) !important;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  user-select: none;
}

.device-inner-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15) !important;
}

.device-inner-card:active {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1) !important;
}
</style>
