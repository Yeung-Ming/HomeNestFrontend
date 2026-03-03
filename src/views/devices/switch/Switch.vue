<script setup>
import { defineEmits,computed, inject, onMounted, reactive, onBeforeMount,ref,watch, onActivated, nextTick } from 'vue'
import {useRoute,useRouter} from 'vue-router'
import message from '../../../plugins/message';
import LoadingOverlay from '../../../plugins/LoadingOverlay.vue';
import {  cloneDeep } from 'lodash-es'

const axios = inject('axios')
const route = useRoute()
const router = useRouter()

const loading = ref(true)
const deviceName = route.params.deviceName

const switchDetail = reactive({
    relay:{
        status:false
    }
})

async function getSwitchDetail(){
   
    try {
    const httpResponse = await axios.get(deviceName)
    const response = httpResponse.data
    
    if (!response.success) {
      message.error(response.message)
      router.go(-1)
      return
    }
    
    const data = response.data
    if (data.deviceName !== deviceName) {
      message.error("接口返回的设备信息与页面不符")
      router.go(-1)
      return
    }
    
    const detailRes = data.methodResult
    if (detailRes == null || detailRes == undefined) {
      message.error("接口没有返回有效信息")
      router.go(-1)
      return
    }
    
    const statusObj = detailRes.relay
    if (statusObj['msg']) {
      message.error("接口返回异常: " + statusObj['msg'])
      router.go(-1)
      return
    }
    
    // 更新状态
    switchDetail.relay.status = statusObj.status
    
    // 关键修复：等待 DOM 更新和动画完成后再关闭遮罩层
    await nextTick()
    setTimeout(()=>{   loading.value = false},300)
 
    
  } catch (error) {
    console.error('获取设备详情失败:', error)
    message.error("网络请求失败")
    router.go(-1)
  }
}

function switchChanged(detail){
    axios.post('/'+deviceName,detail).then(httpResponse =>{
        var response = httpResponse.data
        if(!response.success){
            message.error(response.message)
           
            return
        }
        var data = response.data
        if(data.relay['msg']){
            message.error(data.relay.msg)
         
            return
        }
        console.log("post-status",data)
        if(data.relay.status !== detail.relay.status){
            message.warn("后端更改继电器导通状态和目标状态不符")
            return
        }
    })
}
const watchCount = ref(0)
watch(computed(()=>switchDetail.relay.status),(newValue,oldValue)=>{
  
        var detail = cloneDeep(switchDetail)
        switchChanged(detail)
  
})

onMounted(()=>{
    getSwitchDetail()
})

</script>

<template>
    <loading-overlay :fullscreen="false" :persistent="true"  v-model="loading" ></loading-overlay>
    <v-container>
        <v-row no-gutters align="center" class="mb-2">
            <v-col cols="3" class="d-flex align-center">
                <span class="text-body-1">继电器状态:</span>
            </v-col>
            <v-col>&nbsp;</v-col>
            <v-col cols="8" class="d-flex align-center" style="height: 40px;">
                <v-switch v-model="switchDetail.relay.status" 
                 color="primary"
                class="switch ma-0 pa-0"
                 hide-details density="compact"></v-switch>

            </v-col>
        </v-row>
    </v-container>
</template>
<style scoped></style>