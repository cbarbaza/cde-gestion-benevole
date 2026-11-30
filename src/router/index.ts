import { createRouter, createWebHashHistory } from 'vue-router'
import PermanencesView from '../views/PermanencesView.vue'

// Hash history : un seul build valable sur tout hébergeur statique, sans config serveur.
export default createRouter({
  history: createWebHashHistory(),
  routes: [{ path: '/', name: 'permanences', component: PermanencesView }],
})
