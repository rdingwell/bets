import type { PropsWithChildren, ReactNode } from 'react'
import { Link, usePage } from '@inertiajs/react'
import AppHeader from '~/components/hc/AppHeader'

type AdminPageProps = PropsWithChildren<{
  title: string
  subtitle?: string
  crumbs?: ReactNode
  actions?: ReactNode
}>

export default function AdminPage({ title, subtitle, crumbs, actions, children }: AdminPageProps) {
  const page = usePage()
  const user = page.props.user as
    | { fullName?: string; email?: string; initials?: string; role?: string }
    | undefined

  const userName = user?.fullName || user?.email || 'Signed in'
  const userSubtitle = user?.role ? user.role : undefined
  const initials = user?.initials || (userName?.[0] ? userName[0].toUpperCase() : 'U')

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader title={title} subtitle={subtitle} userName={userName} userSubtitle={userSubtitle} initials={initials} />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-10">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="text-sm text-slate-600">
              {crumbs ?? (
                <Link href="/admin" className="underline">
                  Admin
                </Link>
              )}
            </div>
            {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
          </div>

          {children}
        </div>
      </div>
    </div>
  )
}

