import { createApp } from 'vue'
import router from './router'
import instance from './request'
import { message, success, warn, error } from './plugins/message'

// Vuetify
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

// Components
import App from './App.vue'

const vuetify = createVuetify({
  components,
  directives,
})

export const app = createApp(App)
app.use(router)
app.provide('axios',instance)

app.use(vuetify)
app.mount('#app')
