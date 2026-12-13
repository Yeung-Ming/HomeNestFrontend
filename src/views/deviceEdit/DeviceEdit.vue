<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SvgIcon from '@jamescoyle/vue-icon'
import { mdiArrowLeft, mdiRefresh } from '@mdi/js'
import IoSelect from '../../components/IoSelect.vue'
import TimerRuleForm from '../../components/timer/TimerRuleForm.vue'
import TimerDisableDialog from '../../components/timer/TimerDisableDialog.vue'
import {
  createIgnore,
  getDevice,
  getDeviceTimer,
  listDeviceTypes,
  registerDevice,
  saveDeviceTimer,
} from '../../api/device'
import { listIo } from '../../api/io'
import { DEVICE_TYPE_OPTIONS } from '../../constants/device'
import {
  defaultTimerRule,
  todayString,
  toTimerPayload,
  validateTimerRule,
} from '../../utils/timer'
import message from '../../plugins/message'

const route = useRoute()
const router = useRouter()

const deviceId = computed(() => (route.params.id ? Number(route.params.id) : 0))
const isEdit = computed(() => deviceId.value > 0)
const title = computed(() => (isEdit.value ? '编辑设备' : '新增设备'))

const form = reactive({
  deviceName: '',
  deviceType: 'switch',
  switch_do: null,
  switch_di: null,
  trigger_do: 'Height',
  trigger_di: 'Height',
})

const triggerItems = [
  { title: '高电平触发（Height）', value: 'Height' },
  { title: '低电平触发（Low）', value: 'Low' },
]

const ioList = ref([])
const ownIoIds = ref([])
const deviceTypes = ref(DEVICE_TYPE_OPTIONS)
const timer = ref(defaultTimerRule())
const originalTimer = ref(null)
const timerLoaded = ref(false)

const loading = ref(true)
const saving = ref(false)
const loadError = ref('')
const timerLoadError = ref('')
const formError = ref('')

const disableDialogOpen = ref(false)
let disableActionChosen = false

function normalizeTypes(list) {
  if (!Array.isArray(list) || list.length === 0) return DEVICE_TYPE_OPTIONS
  return list.map((item) => ({
    title: `${item.name || item.code}（${item.code}）`,
    value: item.code,
  }))
}

function normalizeTimer(data) {
  return {
    ...defaultTimerRule(),
    enable: Boolean(data?.enable),
    dayListForTimerTask: Array.isArray(data?.dayListForTimerTask)
      ? [...data.dayListForTimerTask]
      : [],
    whatTime: data?.whatTime || '18:30:00',
    taskHopeState: data?.taskHopeState ?? true,
    taskDuration: Number(data?.taskDuration) || 0,
    ignores: Array.isArray(data?.ignores) ? [...data.ignores] : [],
  }
}

async function load() {
  loading.value = true
  loadError.value = ''
  timerLoadError.value = ''
  formError.value = ''

  try {
    ioList.value = (await listIo()) || []
  } catch (error) {
    loadError.value = error.message || '加载 IO 失败'
    loading.value = false
    return
  }

  try {
    deviceTypes.value = normalizeTypes(await listDeviceTypes())
  } catch (error) {
    deviceTypes.value = DEVICE_TYPE_OPTIONS
  }

  if (isEdit.value) {
    try {
      const device = await getDevice(deviceId.value)
      if (device.deviceType !== 'switch') throw new Error('当前只支持编辑 switch 设备')
      form.deviceName = device.name || ''
      form.deviceType = device.deviceType || 'switch'
      form.switch_do = device.switch?.doIoId ?? null
      form.switch_di = device.switch?.diIoId ?? null
      form.trigger_do = device.switch?.triggerDo || 'Height'
      form.trigger_di = device.switch?.triggerDi || 'Height'
      ownIoIds.value = [form.switch_do, form.switch_di].filter(
        (value) => value !== null && value !== undefined
      )
    } catch (error) {
      loadError.value = error.message || '加载设备失败'
    }

    try {
      const timerData = await getDeviceTimer(deviceId.value)
      originalTimer.value = timerData
      timer.value = normalizeTimer(timerData)
      timerLoaded.value = true
    } catch (error) {
      timerLoadError.value = error.message || '加载长期定时失败'
      originalTimer.value = null
      timer.value = defaultTimerRule()
      timerLoaded.value = false
    }
  } else {
    originalTimer.value = null
    timer.value = defaultTimerRule()
    timerLoaded.value = true
  }

  loading.value = false
}

function validate() {
  if (!form.deviceName.trim()) return '请输入设备名称'
  if (!form.switch_do) return '请选择输出引脚'
  if (!form.trigger_do) return '请选择输出触发方式'
  if (form.switch_di && !form.trigger_di) return '选择输入引脚后必须选择输入触发方式'
  if (form.switch_di && form.switch_di === form.switch_do) return '输入引脚和输出引脚不能相同'
  if (!timerLoaded.value) return timerLoadError.value || '长期定时尚未加载完成，请重试'
  return validateTimerRule(timer.value)
}

function buildBasePayload() {
  const payload = {
    deviceType: form.deviceType,
    deviceName: form.deviceName.trim(),
    switch_do: form.switch_do,
    trigger_do: form.trigger_do,
  }
  if (isEdit.value) payload.deviceId = deviceId.value
  // 未绑定 DI 时完全省略，避免后端把 0 当作有效 IO
  if (form.switch_di) {
    payload.switch_di = form.switch_di
    payload.trigger_di = form.trigger_di
  }
  return payload
}

async function performSave({ ignoreToday = false, disableTimer = false } = {}) {
  saving.value = true
  formError.value = ''
  try {
    const payload = buildBasePayload()

    // 新增时，长期定时必须随设备一起提交
    if (!isEdit.value && timer.value.enable) {
      payload.timerTask = toTimerPayload(timer.value)
    }

    const saved = await registerDevice(payload)
    const id = saved?.id || deviceId.value

    if (isEdit.value && id) {
      if (ignoreToday) {
        await createIgnore({ deviceId: id, ignoreDate: todayString() })
      } else if (disableTimer) {
        await saveDeviceTimer(id, { enable: false })
      } else {
        await saveDeviceTimer(id, toTimerPayload(timer.value))
      }
    }

    message.success('保存成功')
    if (id) router.replace({ name: 'device-detail', params: { id } })
    else router.replace({ name: 'index' })
  } catch (error) {
    formError.value = error.message || '保存失败'
    message.error(formError.value)
  } finally {
    saving.value = false
  }
}

async function submit() {
  formError.value = validate()
  if (formError.value) return

  // 已启用规则改为关闭：先让用户选择忽略当天还是直接关闭
  if (isEdit.value && originalTimer.value?.enable && !timer.value.enable) {
    disableActionChosen = false
    disableDialogOpen.value = true
    return
  }

  await performSave()
}

function onDisableDialogToggle(open) {
  disableDialogOpen.value = open
  if (!open && !disableActionChosen) {
    // 用户取消：把开关恢复为启用
    timer.value = { ...timer.value, enable: true }
  }
  if (!open) disableActionChosen = false
}

function onDisableIgnore() {
  disableActionChosen = true
  performSave({ ignoreToday: true })
}

function onDisableDirect() {
  disableActionChosen = true
  performSave({ disableTimer: true })
}

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push({ name: 'index' })
}

onMounted(load)
</script>

<template>
  <v-layout>
    <v-app-bar color="teal-darken-4" image="https://picsum.photos/1920/1080?random">
      <template v-slot:image>
        <v-img gradient="to top right, rgba(19,84,122,.8), rgba(128,208,199,.8)"></v-img>
      </template>

      <template v-slot:prepend>
        <v-app-bar-nav-icon @click="goBack">
          <svg-icon type="mdi" :path="mdiArrowLeft" />
        </v-app-bar-nav-icon>
      </template>

      <v-app-bar-title>{{ title }}</v-app-bar-title>
    </v-app-bar>

    <v-main>
      <v-container style="max-width: 640px">
        <div v-if="loading" class="d-flex justify-center pa-12">
          <v-progress-circular indeterminate color="teal" />
        </div>

        <v-alert v-else-if="loadError" type="error" variant="tonal" class="mt-6">
          <div class="d-flex align-center justify-space-between flex-wrap ga-3">
            <span>{{ loadError }}</span>
            <v-btn variant="text" @click="load">
              <svg-icon type="mdi" :path="mdiRefresh" class="mr-1" />重试
            </v-btn>
          </div>
        </v-alert>

        <v-form v-else @submit.prevent="submit">
          <v-text-field
            v-model="form.deviceName"
            label="设备名称（deviceName）"
            variant="outlined"
            class="mb-4"
            maxlength="50"
            counter
          ></v-text-field>

          <v-select
            v-model="form.deviceType"
            :items="deviceTypes"
            label="设备类型（deviceType）"
            variant="outlined"
            :disabled="isEdit || deviceTypes.length <= 1"
            class="mb-4"
          ></v-select>

          <IoSelect
            v-model="form.switch_do"
            :io-list="ioList"
            :own-ids="ownIoIds"
            :clearable="false"
            label="输出引脚（switch_do）"
            class="mb-6"
          />

          <v-select
            v-model="form.trigger_do"
            :items="triggerItems"
            label="输出触发方式（trigger_do）"
            variant="outlined"
            class="mb-6"
          ></v-select>

          <v-divider class="mb-6"></v-divider>

          <IoSelect
            v-model="form.switch_di"
            :io-list="ioList"
            :own-ids="ownIoIds"
            label="输入引脚（switch_di，可选）"
            class="mb-6"
          />

          <v-select
            v-model="form.trigger_di"
            :items="triggerItems"
            :disabled="!form.switch_di"
            label="输入触发方式（trigger_di）"
            variant="outlined"
            class="mb-4"
          ></v-select>

          <v-divider class="my-6"></v-divider>

          <v-alert v-if="timerLoadError" type="warning" variant="tonal" class="mb-4">
            <div class="d-flex align-center justify-space-between flex-wrap ga-2">
              <span>{{ timerLoadError }}</span>
              <v-btn variant="text" size="small" @click="load">重试</v-btn>
            </div>
          </v-alert>
          <TimerRuleForm v-else v-model="timer" :disabled="saving" />

          <v-alert v-if="formError" type="error" variant="tonal" class="mt-4">
            {{ formError }}
          </v-alert>

          <div class="d-flex justify-end ga-2 mt-6">
            <v-btn variant="text" @click="goBack">取消</v-btn>
            <v-btn type="submit" color="teal" variant="flat" :loading="saving">保存</v-btn>
          </div>
        </v-form>
      </v-container>
    </v-main>

    <TimerDisableDialog
      :model-value="disableDialogOpen"
      :device-name="form.deviceName"
      @update:model-value="onDisableDialogToggle"
      @ignore="onDisableIgnore"
      @disable="onDisableDirect"
    />
  </v-layout>
</template>
