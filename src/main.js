import { createApp } from 'vue'
import App from './App.vue'
import store from './store'
import './assets/styles/reset.css'
import './assets/styles/global.scss'

createApp(App)
  .use(store)
  .mount('#app')
