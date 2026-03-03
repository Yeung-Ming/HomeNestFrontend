<script setup>
import { computed, ref, watch, onMounted, inject, reactive, onBeforeMount, onActivated, nextTick } from 'vue'
import { useRoute } from 'vue-router';
import message from '../../../plugins/message';
import router from '../../../router'
import { debounce, cloneDeep } from 'lodash-es'
import LoadingOverlay from '../../../plugins/LoadingOverlay.vue';

const axios = inject('axios')
const route = useRoute()
const deviceName = ref(route.params.deviceName)

const loading = ref(true)
const detail = reactive({
    power: {
        voltagePercentage: 0
    }
})



function getDeviceDetail() {
    // console.log("backend deviceName",res.data.deviceName)
    axios.get(deviceName.value).then(async response => {
        console.log("response,", response)
        var res = response.data
        console.log("res", res)
        if (!res.success) {
            message.error(res.message)
            return;
        }


        if (res.data.deviceName !== deviceName.value) {
            message.error("接口返回的设备信息与页面不符")
            router.go(-1)
            return;
        }
        let detailRes = res.data.methodResult
        if (!detailRes['power']) {
            message.error(detailRes['msg']);
            return;
        }
        detail.power.voltagePercentage = detailRes.power.voltagePercentage
        await nextTick()
        setTimeout(() => {
            loading.value = false
        }, 300)

    }).catch(error => {
        console.log("speeder error",error)
        if (
            error.code === "ECONNABORTED" ||
            error.message?.includes("timeout") ||
            error.message?.includes("超时")
        ) {
            message.error("可控硅不在线");
        }
        router.go(-1)
        loading.value = false
    })
}
const debouncedRequest = debounce((deviceName, detail) => {
    console.log("请求体：", detail.power.voltagePercentage)
    axios.post(`/` + deviceName, detail).then(httpResponse => {
        var response = httpResponse.data

        if (!response.success) {
            message.error(response.message)
            return;
        }
        var power = response.data.power
        if (power['msg']) {
            message.error(power.msg)
            return
        }


    })
}, 100)
const targetValue = ref('')
const requestQueue = ref([])  // 请求队列


const detailRef = computed(() => detail.power.voltagePercentage)
const watchCount = ref(0);
watch(detailRef, (newValue, oldValue) => {

    const detail1 = cloneDeep(detail)
    debouncedRequest(deviceName.value, detail1)




})

onMounted(() => {

    getDeviceDetail()
})
onActivated(() => {
    loading.value = true
})
</script>

<template>
    <div>
        <v-container>
            <LoadingOverlay :fullscreen="false" :persistent="true" v-model="loading"></LoadingOverlay>
            <v-row>
                <v-col>
                    <span> 速度:</span>
                </v-col>
                <v-col>
                    <v-slider step="1" max="100" v-model="detail.power.voltagePercentage"></v-slider>
                </v-col>
                <v-col>
                    <span>{{ detail.power.voltagePercentage }}</span>
                </v-col>
            </v-row>

        </v-container>
    </div>
</template>

<style scoped></style>
