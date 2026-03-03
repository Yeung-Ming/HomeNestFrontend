<template>
  <v-snackbar 
    v-model="show" 
    :timeout="timeout"
    :color="color"
    location="top"
  >
    <div class="d-flex align-center">
      <v-icon v-if="icon" :icon="icon" class="mr-2"></v-icon>
      <span>{{ text }}</span>
    </div>
  </v-snackbar>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({ 
  text: String,
  type: {
    type: String,
    default: 'info'
  },
  timeout: {
    type: Number,
    default: 2000
  }
})

const show = ref(true)

// 根据类型返回对应的颜色和图标
const colorMap = {
  success: 'success',
  warn: 'warning', 
  error: 'error',
  info: 'info'
}

const iconMap = {
  success: 'mdi-check-circle',
  warn: 'mdi-alert',
  error: 'mdi-close-circle',
  info: 'mdi-information'
}

const color = colorMap[props.type] || 'info'
const icon = iconMap[props.type] || null
</script>