'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Loader2 } from 'lucide-react'

import { apiFetch } from '@/lib/api'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [authorized, setAuthorized] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Skip guard check on the login page itself to avoid infinite loop
    if (pathname === '/admin/login') {
      setAuthorized(true)
      setLoading(false)
      return
    }

    apiFetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) throw new Error('Not authenticated')
        return res.json()
      })
      .then((data) => {
        const isAdminRole = data.role === 'owner' || data.role === 'staff_admin'
        const isPinVerified = data.adminPinVerified === true

        if (isAdminRole && isPinVerified) {
          // Extra guard: /admin/staff and /admin/audit require owner role
          if ((pathname.startsWith('/admin/staff') || pathname.startsWith('/admin/audit')) && data.role !== 'owner') {
            router.push('/admin/requests')
            return
          }
          setAuthorized(true)
        } else {
          router.push('/admin/login')
        }
        setLoading(false)
      })
      .catch(() => {
        router.push('/admin/login')
        setLoading(false)
      })
  }, [pathname, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        <Loader2 className="animate-spin text-amber-500" size={32} />
      </div>
    )
  }

  return <>{children}</>
}
