<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  deviceName: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue', 'ignore', 'disable'])

const choice = ref('ignore')

watch(
  () => props.modelValue,
  (open) => {
    if (open) choice.value = 'ignore'
  },
  { immediate: true }
)

function close() {
  emit('update:modelValue', false)
}

function confirm() {
  emit(choice.value === 'ignore' ? 'ignore' : 'disable')
  close()
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="520"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="text-subtitle-1">关闭长期定时？</v-card-title>
      <v-card-text>
        <p class="text-body-2 mb-4">
          {{ deviceName ? `设备「${deviceName}」` : '当前设备' }}的长期定时已启用，请选择关闭方式：
        </p>

        <v-radio-group v-model="choice" hide-details>
          <v-radio value="ignore">
            <template #label>
              <div>
                <div class="text-body-2">忽略当天（跳过下一次触发）</div>
                <div class="text-caption text-medium-emphasis">
                  规则保持启用，跳过下一次到点执行后继续。如果今天的触发时间已经过去，实际跳过的是下一次（可能是明天）。
                </div>
              </div>
            </template>
          </v-radio>

          <v-radio value="disable" class="mt-3">
            <template #label>
              <div>
                <div class="text-body-2">直接关闭</div>
                <div class="text-caption text-medium-emphasis">
                  停用并删除当前长期定时规则，之后不再触发。
                </div>
              </div>
            </template>
          </v-radio>
        </v-radio-group>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="close">取消</v-btn>
        <v-btn color="teal" variant="flat" @click="confirm">确定</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
