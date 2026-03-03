<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
    icon: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    deviceType:{
        type:String,
        required:true
    }
})

// 定义点击事件
const emit = defineEmits(['click'])

const handleClick = () => {
    emit('click', props)
}
</script>

<template>
    <v-card 
        class="device-inner-card" 
        elevation="4" 
        @click="handleClick"
        style="cursor: pointer;"
    >
        <v-container>
            <v-row no-gutters>
                <v-col cols="2" xs="2" sm="2">
                    <v-avatar rounded="0" :image="icon" size="30"></v-avatar>
                </v-col>
                <v-col cols="10" xs="10" sm="10">
                    <span>{{ name }}</span>
                </v-col>
            </v-row>
        </v-container>
    </v-card>
</template>

<style scoped>
.device-inner-card {
    /* 粗边框 */
    border: 2px solid rgba(0, 0, 0, 0.15) !important;
    
    /* 悬停浮动效果 */
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    
    /* 添加点击时的视觉反馈 */
    user-select: none;
}

.device-inner-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15) !important;
}

/* 点击时的按下效果 */
.device-inner-card:active {
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1) !important;
}
</style>