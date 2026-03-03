<script setup>
import {computed, ref,defineAsyncComponent,onMounted,onBeforeUnmount } from 'vue'
import { useRoute,useRouter } from 'vue-router';
import SvgIcon from '@jamescoyle/vue-icon'
import { mdiArrowLeft } from '@mdi/js'
const route = useRoute()
const router = useRouter()

const title = ref(route.params.deviceName || "")
const deviceType = ref(route.params.deviceType || "")
const CurrentDevice = computed(()=>{
    const componentMap = {
        'Error':()=>import('../Error.vue'),
        'Speeder':()=>import('../devices/speeder/Speeder.vue'),
        'Switch': ()=>import('../devices/switch/Switch.vue')
    }
    return defineAsyncComponent(componentMap[deviceType.value] || componentMap['Error'])
})


const canExit = ref(false)

const onNativeBack = () => {
  // 检查是否有路由历史
  const hasHistory = window.history.length > 1
  console.log("返回打印","hasHistory:"+hasHistory)
  if (hasHistory && router.options.history.state.back) {
    router.back()
  } else {
    // 首页逻辑：显示提示或什么都不做
    if (canExit.value) {
      // 如果调用了 Android 退出接口
      if (window.Android?.exitApp) {
        window.Android.exitApp()
      }
    } else {
      canExit.value = true
      setTimeout(() => canExit.value = false, 2000)
      console.log('再按一次退出')
    }
  }
}

onMounted(() => {
  window.addEventListener('native-back', onNativeBack)
  // 暴露给 Android 直接调用
  window.onNativeBack = onNativeBack
})

onBeforeUnmount(() => {
  window.removeEventListener('native-back', onNativeBack)
  delete window.onNativeBack
})

</script>
<template>
     <v-layout>
    <v-app-bar
        color="teal-darken-4"
        image="https://picsum.photos/1920/1080?random"
      >
        <template v-slot:image>
          <v-img
            gradient="to top right, rgba(19,84,122,.8), rgba(128,208,199,.8)"
          ></v-img>
        </template>

        <template v-slot:prepend>
          <v-app-bar-nav-icon :to="'/'">
            <svg-icon type="mdi" :path="mdiArrowLeft"/>
          </v-app-bar-nav-icon>
        </template>

        <v-app-bar-title>{{title}}</v-app-bar-title>
      </v-app-bar>
      <v-main>
        <CurrentDevice ></CurrentDevice >
      </v-main>
    </v-layout>
</template>