<!-- components/LoadingOverlay.vue -->
<script setup>
import { computed } from 'vue'
import SvgIcon from '@jamescoyle/vue-icon'
import { mdiLoading } from '@mdi/js'

const props = defineProps({
  // v-model 绑定值
  modelValue: {
    type: Boolean,
    default: false
  },
  // 加载文本
  text: {
    type: String,
    default: '加载中...'
  },
  // 遮罩层颜色
  scrimColor: {
    type: String,
    default: 'rgba(0, 0, 0, 1)'
  },
  // 主题色
  color: {
    type: String,
    default: 'teal-darken-2'
  },
  // 是否显示进度条
  showProgress: {
    type: Boolean,
    default: true
  },
  // 是否显示旋转图标
  showIcon: {
    type: Boolean,
    default: true
  },
  // 卡片宽度
  width: {
    type: [String, Number],
    default: 200
  },
  // 是否全屏（覆盖整个视口）
  fullscreen: {
    type: Boolean,
    default: false
  },
  // 点击遮罩层是否关闭（通常加载中不允许关闭）
  persistent: {
    type: Boolean,
    default: true
  },
  // 过渡动画时长（毫秒）
  transitionDuration: {
    type: Number,
    default: 300
  }
})

const emit = defineEmits(['update:modelValue', 'open', 'close'])

const isVisible = computed({
  get: () => props.modelValue,
  set: (val) => {
    emit('update:modelValue', val)
    if (val) {
      emit('open')
    } else {
      emit('close')
    }
  }
})

const cardWidth = computed(() => {
  return typeof props.width === 'number' ? `${props.width}px` : props.width
})
</script>

<template>
  <v-overlay
    v-model="isVisible"
    :class="'align-center justify-center'"
    :persistent="persistent"
    :scrim="scrimColor"
    :transition="`fade-transition`"
    :style="{ '--transition-duration': `${transitionDuration}ms` }"
  >
    <v-card
      class="loading-card pa-6 rounded-xl"
      color="surface"
      elevation="8"
      :width="cardWidth"
    >
      <div class="d-flex flex-column align-center gap-4">
        <!-- 旋转图标 -->
        <v-icon
          v-if="showIcon"
          size="48"
          :color="color"
          class="loading-spin"
        >
          <svg-icon type="mdi" :path="mdiLoading"/>
        </v-icon>
        
        <!-- 加载文本 -->
        <div 
          class="text-subtitle-1 font-weight-medium text-grey-darken-2 loading-text"
          v-if="text"
        >
          {{ text }}
        </div>
        

        
        <!-- 插槽：自定义内容 -->
        <slot name="extra"></slot>
      </div>
    </v-card>
    
    <!-- 插槽：完全自定义覆盖内容 -->
    <slot></slot>
  </v-overlay>
</template>

<style scoped>
/* 全屏模式 */
.fullscreen-overlay {
  position: fixed !important;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
}

/* 旋转动画 */
.loading-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 卡片入场动画 */
.loading-card {
  animation: scale-in var(--transition-duration, 300ms) ease-out;
}

@keyframes scale-in {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

/* 文本淡入 */
.loading-text {
  animation: fade-in var(--transition-duration, 300ms) ease-out;
}

@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 进度条动画 */
.loading-progress {
  animation: slide-in var(--transition-duration, 300ms) ease-out;
}

@keyframes slide-in {
  from {
    opacity: 0;
    width: 0%;
  }
  to {
    opacity: 1;
    width: 80%;
  }
}

/* 遮罩层过渡 */
:deep(.v-overlay__scrim) {
  transition: opacity var(--transition-duration, 300ms) ease !important;
}

:deep(.v-overlay__content) {
  transition: transform var(--transition-duration, 300ms) ease, 
              opacity var(--transition-duration, 300ms) ease !important;
}
</style>