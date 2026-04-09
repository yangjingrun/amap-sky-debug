import { createApp } from 'vue'
import VueAMap, { initAMapApiLoader } from '@vuemap/vue-amap'
import '@vuemap/vue-amap/dist/style.css'
import './style.css'
import App from './App.vue'

const app = createApp(App)
initAMapApiLoader({
  key: '',
  offline: true,
})

app.use(VueAMap)
app.mount('#app')
