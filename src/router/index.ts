import { createRouter, createWebHashHistory } from 'vue-router'
import PermanencesView from '../views/PermanencesView.vue'

// Hash history: one build works on any static host, with no server config.
export default createRouter({
  history: createWebHashHistory(),
  routes: [{ path: '/', name: 'permanences', component: PermanencesView }],
})
