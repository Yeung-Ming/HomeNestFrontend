<script setup>
import DeviceComponent from '../../components/DeviceComponent.vue'
import SvgIcon from '@jamescoyle/vue-icon'
import { mdiPlus, mdiRefresh } from '@mdi/js'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { listDevices } from '../../api/device'
import message from '../../plugins/message'

const router = useRouter()
const devices = ref([])
const loading = ref(true)
const errorMessage = ref('')

async function loadDevices() {
  loading.value = true
  errorMessage.value = ''
  try {
    const data = await listDevices({ pageNo: 1, pageSize: 50 })
    // 后端返回 Set，顺序不稳定；前端按名称排序保证展示稳定
    devices.value = [...(data || [])].sort((a, b) =>
      String(a.name || '').localeCompare(String(b.name || ''), 'zh-Hans-CN')
    )
  } catch (error) {
    errorMessage.value = error.message || '加载设备失败'
  } finally {
    loading.value = false
  }
}

function deviceClicked(device) {
  if (!device?.id) {
    message.warn('设备缺少 id，无法打开')
    return
  }
  router.push({ name: 'device-detail', params: { id: device.id } })
}

function addDevice() {
  router.push({ name: 'device-new' })
}

onMounted(loadDevices)
</script>

<template>
  <v-layout>
    <v-app-bar color="teal-darken-4" image="https://picsum.photos/1920/1080?random">
      <template v-slot:image>
        <v-img gradient="to top right, rgba(19,84,122,.8), rgba(128,208,199,.8)"></v-img>
      </template>

      <v-app-bar-title>房间电气管理</v-app-bar-title>

      <template v-slot:append>
        <v-btn icon variant="text" aria-label="新增设备" @click="addDevice">
          <svg-icon type="mdi" :path="mdiPlus" />
        </v-btn>
      </template>
    </v-app-bar>

    <v-main>
      <v-container class="device-list">
        <div v-if="loading" class="d-flex justify-center pa-12">
          <v-progress-circular indeterminate color="teal" />
        </div>

        <v-alert v-else-if="errorMessage" type="error" variant="tonal" class="mt-8">
          <div class="d-flex align-center justify-space-between flex-wrap ga-3">
            <span>{{ errorMessage }}</span>
            <v-btn variant="text" @click="loadDevices">
              <svg-icon type="mdi" :path="mdiRefresh" class="mr-1" />重试
            </v-btn>
          </div>
        </v-alert>

        <div v-else-if="devices.length === 0" class="text-center text-medium-emphasis pa-12">
          <p class="text-body-1">还没有设备</p>
          <v-btn class="mt-4" color="teal" variant="flat" @click="addDevice">
            <svg-icon type="mdi" :path="mdiPlus" class="mr-1" />新增设备
          </v-btn>
        </div>

        <v-list v-else bg-color="transparent" class="pa-0">
          <v-list-item v-for="device in devices" :key="device.id" class="device-item pa-0">
            <DeviceComponent :device="device" @click="deviceClicked" />
          </v-list-item>
        </v-list>
      </v-container>
    </v-main>
  </v-layout>
</template>

<style scoped>
.device-list {
  max-width: 800px;
  margin: 0 auto;
}

.device-item {
  margin-bottom: 2rem;
}

.device-item:first-child {
  margin-top: 3rem;
}

.device-item:last-child {
  margin-bottom: 0;
}
</style>
