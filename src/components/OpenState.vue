<template>
    <div>
        <v-btn v-show="!openState" variant="outlined" base-color="red">断开</v-btn>
        <v-btn v-show="openState"  variant="outlined" base-color="green">闭合</v-btn>

    </div>

</template>

<script setup>
import { defineProps ,ref,onMounted} from 'vue';
const prop = defineProps({
    openState: {
        type:Boolean,
        require: true
    }
})





</script>