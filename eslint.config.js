import { configApp } from '@adonisjs/eslint-config'

const app = configApp()

export default [
  ...app,
  {
    ignores: ['inertia/components/hc/**/*.d.ts'],
  },
]
