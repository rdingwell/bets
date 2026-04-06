import type { Data } from '@generated/data'
import { usePage } from '@inertiajs/react'
import { toast, Toaster } from 'sonner'
import { useEffect } from 'react'

export function AppToaster(props: { children: React.ReactNode }) {
  const page = usePage<Data.SharedProps>()

  useEffect(() => {
    toast.dismiss()
  }, [page.url])

  useEffect(() => {
    const error = page.props.flash?.error
    const success = page.props.flash?.success
    if (error) toast.error(error)
    if (success) toast.success(success)
  }, [page.props.flash?.error, page.props.flash?.success])

  return (
    <>
      {props.children}
      <Toaster position="top-center" richColors />
    </>
  )
}

