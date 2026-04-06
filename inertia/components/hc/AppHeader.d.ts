import type { FC } from 'react'

export interface AppHeaderProps {
  title?: string
  subtitle?: string
  userName?: string
  userSubtitle?: string
  initials?: string
}

declare const AppHeader: FC<AppHeaderProps>
export default AppHeader
