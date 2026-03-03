import { createWebHistory, createRouter } from "vue-router";

const routes = [
  {
    path: "/",
    name:"index",
    component: ()=> import('../views/index/Devices.vue')
  },
  {
    path: "/detail/:deviceType?/:deviceName?",
    name: "detail",
    component: ()=> import('../views/deviceDetail/DeviceDetail.vue')
  }
 
  
];
const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
