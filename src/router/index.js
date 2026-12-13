import { createWebHistory, createRouter } from "vue-router";

const routes = [
  {
    path: "/",
    name: "index",
    component: () => import("../views/index/Devices.vue"),
  },
  {
    path: "/device/new",
    name: "device-new",
    component: () => import("../views/deviceEdit/DeviceEdit.vue"),
  },
  {
    path: "/device/:id/edit",
    name: "device-edit",
    component: () => import("../views/deviceEdit/DeviceEdit.vue"),
  },
  {
    path: "/device/:id",
    name: "device-detail",
    component: () => import("../views/deviceDetail/DeviceDetail.vue"),
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
