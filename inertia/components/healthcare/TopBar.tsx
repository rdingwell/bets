import { Link } from '@adonisjs/inertia/react'

export function TopBar(props: {
  title: string
  subtitle: string
  userName?: string
  userSubtitle?: string
  initials?: string
}) {
  const { title, subtitle, userName, userSubtitle, initials } = props

  return (
    <div className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-10 lg:py-12">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.5rem] font-bold tracking-tight text-slate-900 mb-3 leading-[1.12]">
              {title}
            </h1>
            <p className="font-sans text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          </div>
          {userName ? (
            <div className="flex items-center gap-5 shrink-0">
              <div className="text-right font-sans">
                <div className="text-base font-bold text-slate-900">{userName}</div>
                {userSubtitle ? (
                  <div className="text-sm text-slate-500 mt-1.5">{userSubtitle}</div>
                ) : null}
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold shadow-sm ring-2 ring-white">
                {initials || userName.slice(0, 2).toUpperCase()}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-sm shrink-0">
              <Link href="/login" className="text-slate-600 hover:text-slate-900">
                Login
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-md shadow-blue-600/20"
              >
                Signup
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

