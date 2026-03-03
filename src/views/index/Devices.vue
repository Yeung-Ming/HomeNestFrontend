<script setup>
import DeviceComponent from '../../components/DeviceComponent.vue';
import { inject, onMounted, ref } from 'vue';
import { message } from '../../plugins/message'
import router from '../../router';
const axios = inject('axios')
const loading = ref(true)
onMounted(() => {
    getDevice()
})

function getIconByDeviceType(type) {
    const map = {
        "Speeder": '/Speeder.png',
        "Switch": '/switch.png'
    }
    return map[type] || ""
}

function getDevice() {
    axios.get('/').then(response => {
        var apiRes = response.data;
        console.log("获取成功1", apiRes)
        if (!apiRes.success) {
            message.error(apiRes.message)
        }
        message.success(apiRes.message)
        devices.value = apiRes.data
    })
}
function deviceClicked(e) {
    console.log("e", e)
    if (e.name === null || e.name === undefined || e.deviceType === null || e.deviceType === undefined) {
        message.warn("没有定义设备名称或设备类型")
    }
    router.push({
        name: "detail",
        params: { deviceType: e.deviceType, deviceName: e.name }
    })
}

const devices = ref([])
</script>

<template>
    <v-layout>
        <v-app-bar color="teal-darken-4" image="https://picsum.photos/1920/1080?random">
            <template v-slot:image>
                <v-img gradient="to top right, rgba(19,84,122,.8), rgba(128,208,199,.8)"></v-img>
            </template>
            <v-app-bar-title>房间电气管理</v-app-bar-title>
        </v-app-bar>
        <v-main>
            <v-container fluid class="fill-height pa-0">
                <v-list class="device-list w-100" bg-color="transparent">
                    <v-list-item v-for="(device, index) in devices" :key="index" class="device-item pa-0">
                        <DeviceComponent @click="deviceClicked" :deviceType="device.deviceType"
                            :icon="getIconByDeviceType(device.deviceType)" :name="device.name"></DeviceComponent>
                    </v-list-item>
                </v-list>
            </v-container>
        </v-main>


    </v-layout>
</template>

<style scoped>
.device-list {
    padding: 0;
    max-width: 800px;
    margin: 0 auto;
}

.device-item {
    margin-bottom: 2rem;
    margin-left: 3rem;
    margin-right: 3rem;
}

.device-item:first-child {
    margin-top: 5rem;
}

.device-item:last-child {
    margin-bottom: 0;
}

/* 悬停效果通过 :deep 穿透到 DeviceComponent 内部的卡片 */
.device-item:hover :deep(.v-card) {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15) !important;
}
</style>