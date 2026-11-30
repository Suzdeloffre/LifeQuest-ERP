import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

// On utilise l'historique « hash » pour rester 100 % statique (pas de serveur
// à configurer pour les routes profondes).
const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/projets' },
  {
    path: '/projets',
    name: 'projects',
    component: () => import('@/views/ProjectsView.vue'),
    meta: { title: 'Projets' },
  },
  {
    path: '/calendrier',
    name: 'calendar',
    component: () => import('@/views/CalendarView.vue'),
    meta: { title: 'Calendrier' },
  },
  {
    path: '/finances',
    name: 'finances',
    component: () => import('@/views/FinancesView.vue'),
    meta: { title: 'Finances' },
  },
  {
    path: '/parametres',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { title: 'Paramètres' },
  },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})
