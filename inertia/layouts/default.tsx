import { usePage } from '@inertiajs/react'
import { Form, Link } from '@adonisjs/inertia/react'
import type { Data } from '@generated/data'

/**
 * Standard app shell: header + main (matches global styles in inertia/css/app.css).
 * Dashboard routes render without this wrapper so they stay full-bleed.
 */
export default function DefaultLayout(props: { children: React.ReactNode }) {
  const { children } = props
  const { user } = usePage<Data.SharedProps>().props

  return (
    <>
      <header>
        <div>
          <Link href="/">Bets</Link>
          <nav>
            {user ? (
              <>
                <Link href="/dashboard/patient-requests">Dashboard</Link>
                {user.role === 'admin' && <Link href="/admin">Admin</Link>}
                <span>{user.initials}</span>
                <Form route="session.destroy">
                  <button type="submit">Logout</button>
                </Form>
              </>
            ) : (
              <>
                <Link href="/signup">Signup</Link>
                <Link href="/login">Login</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>{children}</main>
    </>
  )
}
