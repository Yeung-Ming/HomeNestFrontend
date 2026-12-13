<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SvgIcon from '@jamescoyle/vue-icon'
import { mdiArrowLeft, mdiPencil, mdiRefresh } from '@mdi/js'
import SwitchView from '../devices/switch/Switch.vue'
import ErrorView from '../Error.vue'
import LongTermTimerCard from '../../components/timer/LongTermTimerCard.vue'
import TemporaryTimerCard from '../../components/timer/TemporaryTimerCard.vue'
import { getDevice, getDeviceTimer, listTemporaryTasks } from '../../api/device'

const route = useRoute()
const router = useRouter()

const device = ref(null)
const loading = ref(true)
const errorMessage = ref('')

const timer = ref(null)
const timerLoading = ref(false)
const timerError = ref('')
const timerLoadedOnce = ref(false)

const tasks = ref([])
const tasksLoading = ref(false)
const tasksError = ref('')
const tasksLoadedOnce = ref(false)

const deviceId = computed(() => Number(route.params.id))
const title = computed(() => device.value?.name || '设备详情')
const isSwitch = computed(() => device.value?.deviceType === 'switch')

async function loadDevice() {
  if (!device.value) loading.value = true
  errorMessage.value = ''
  try {
    device.value = await getDevice(deviceId.value)
  } catch (error) {
    device.value = null
    errorMessage.value = error.message || '加载设备失败'
  } finally {
    loading.value = false
  }
}

async function loadTimer() {
  if (!Number.isFinite(deviceId.value) || deviceId.value <= 0) return
  if (!timerLoadedOnce.value) timerLoading.value = true
  timerError.value = ''
  try {
    timer.value = await getDeviceTimer(deviceId.value)
  } catch (error) {
    timer.value = null
    timerError.value = error.message || '加载长期定时失败'
  } finally {
    timerLoadedOnce.value = true
    timerLoading.value = false
  }
}

async function loadTasks() {
  if (!Number.isFinite(deviceId.value) || deviceId.value <= 0) return
  if (!tasksLoadedOnce.value) tasksLoading.value = true
  tasksError.value = ''
  try {
    const data = await listTemporaryTasks(deviceId.value)
    tasks.value = data?.tasks || []
  } catch (error) {
    tasks.value = []
    tasksError.value = error.message || '加载短期定时失败'
  } finally {
    tasksLoadedOnce.value = true
    tasksLoading.value = false
  }
}

async function loadAll() {
  await Promise.allSettled([loadDevice(), loadTimer(), loadTasks()])
}

function refreshAfterTemporary() {
  loadTasks()
  loadDevice()
}

function goEdit() {
  if (!device.value) return
  router.push({ name: 'device-edit', params: { id: device.value.id } })
}

const canExit = ref(false)

const onNativeBack = () => {
  const hasHistory = window.history.length > 1
  if (hasHistory && router.options.history.state.back) {
    router.back()
  } else if (canExit.value) {
    if (window.Android?.exitApp) {
      window.Android.exitApp()
    }
  } else {
    canExit.value = true
    setTimeout(() => (canExit.value = false), 2000)
  }
}

const onWindowFocus = () => {
  if (!device.value) return
  loadDevice()
  loadTimer()
  loadTasks()
}

watch(deviceId, () => {
  device.value = null
  timer.value = null
  tasks.value = []
  timerLoadedOnce.value = false
  tasksLoadedOnce.value = false
  loadAll()
})

onMounted(() => {
  window.addEventListener('native-back', onNativeBack)
  window.addEventListener('focus', onWindowFocus)
  window.onNativeBack = onNativeBack
  loadAll()
})

onBeforeUnmount(() => {
  window.removeEventListener('native-back', onNativeBack)
  window.removeEventListener('focus', onWindowFocus)
  delete window.onNativeBack
})
</script>

<template>
  <v-layout>
    <v-app-bar color="teal-darken-4" image="https://picsum.photos/1920/1080?random">
      <template v-slot:image>
        <v-img gradient="to top right, rgba(19,84,122,.8), rgba(128,208,199,.8)"></v-img>
      </template>

      <template v-slot:prepend>
        <v-app-bar-nav-icon :to="'/'">
          <svg-icon type="mdi" :path="mdiArrowLeft" />
        </v-app-bar-nav-icon>
      </template>

      <v-app-bar-title>{{ title }}</v-app-bar-title>

      <template v-slot:append>
        <v-btn
          v-if="device"
          icon
          variant="text"
          aria-label="编辑设备"
          @click="goEdit"
        >
          <svg-icon type="mdi" :path="mdiPencil" />
        </v-btn>
      </template>
    </v-app-bar>

    <v-main>
      <v-container>
        <div v-if="loading" class="d-flex justify-center pa-12">
          <v-progress-circular indeterminate color="teal" />
        </div>

        <v-alert v-else-if="errorMessage" type="error" variant="tonal" class="mt-6">
          <div class="d-flex align-center justify-space-between flex-wrap ga-3">
            <span>{{ errorMessage }}</span>
            <v-btn variant="text" @click="loadAll">
              <svg-icon type="mdi" :path="mdiRefresh" class="mr-1" />重试
            </v-btn>
          </div>
        </v-alert>

        <template v-else-if="device">
          <template v-if="isSwitch">
            <SwitchView :device="device" @refresh="loadDevice" />

            <LongTermTimerCard
              :device-id="device.id"
              :device-name="device.name"
              :timer="timer"
              :loading="timerLoading"
              :error="timerError"
              @refresh="loadTimer"
            />

            <TemporaryTimerCard
              :device-id="device.id"
              :device-open="Boolean(device.open)"
              :tasks="tasks"
              :loading="tasksLoading"
              :error="tasksError"
              @refresh="refreshAfterTemporary"
            />
          </template>

          <ErrorView v-else :device="device" />
        </template>
      </v-container>
    </v-main>
  </v-layout>
</template>
