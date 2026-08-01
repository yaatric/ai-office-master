'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  FileText,
  Shield,
  RefreshCw,
  Search,
  HardDrive,
  CreditCard,
  UserCheck,
  Users,
  Clock,
} from 'lucide-react'

interface AuditLogItem {
  id: string
  admin_id: string
  admin_email: string
  action: string
  order_id?: string
  details?: string
  ip_address?: string
  timestamp: string
}

export default function OwnerAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([])
  const [loading, setLoading] = useState(false)
  const [filterText, setFilterText] = useState('')

  const fetchAuditLogs = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/audit-logs')
      const data = await res.json()
      if (res.ok) {
        setLogs(data.auditLogs || [])
      }
    } catch (err) {
      console.error('Fetch audit logs error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAuditLogs()
  }, [])

  const filteredLogs = logs.filter(
    (l) =>
      l.admin_email?.toLowerCase().includes(filterText.toLowerCase()) ||
      l.action?.toLowerCase().includes(filterText.toLowerCase()) ||
      l.order_id?.toLowerCase().includes(filterText.toLowerCase()) ||
      l.details?.toLowerCase().includes(filterText.toLowerCase())
  )

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Admin Navbar */}
      <header className="border-b border-white/10 px-6 py-4 bg-zinc-950/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-zinc-950 font-black text-xs">
              OWNER
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-tight">Yaatric Business OS</h1>
              <p className="text-xs text-zinc-500">Super Admin Audit Trail Log Viewer</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/requests"
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <UserCheck size={14} /> Requests
            </Link>
            <Link
              href="/admin/payment"
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <CreditCard size={14} /> Payments
            </Link>
            <Link
              href="/admin/staff"
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <Users size={14} /> Staff
            </Link>
            <Link
              href="/admin/audit"
              className="px-3.5 py-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold flex items-center gap-2"
            >
              <FileText size={14} /> Audit Trail
            </Link>
          </div>
        </div>
      </header>

      {/* Main Audit Logs Table */}
      <div className="max-w-6xl mx-auto w-full px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield size={18} className="text-amber-400" />
            <h2 className="text-sm font-bold text-white">Live Admin Action Audit Log ({logs.length})</h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Search by email, action, order ID..."
                className="bg-zinc-900 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 w-64"
              />
            </div>

            <button
              onClick={fetchAuditLogs}
              className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh Logs
            </button>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3">
            <Clock size={36} className="text-zinc-600" />
            <p className="text-base font-bold text-white">No Audit Log Entries Found</p>
            <p className="text-xs text-zinc-500">Every sensitive action taken by staff admins will appear here</p>
          </div>
        ) : (
          <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-300">
                <thead className="bg-zinc-950/80 border-b border-white/10 text-zinc-400 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3.5">Timestamp</th>
                    <th className="px-5 py-3.5">Admin Email</th>
                    <th className="px-5 py-3.5">Action</th>
                    <th className="px-5 py-3.5">Order ID</th>
                    <th className="px-5 py-3.5">Action Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-zinc-800/40 transition-colors">
                      <td className="px-5 py-3.5 whitespace-nowrap text-zinc-400 font-mono">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-white">{log.admin_email}</td>
                      <td className="px-5 py-3.5">
                        <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-mono font-bold text-[10px]">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-zinc-300">{log.order_id || 'N/A'}</td>
                      <td className="px-5 py-3.5 text-zinc-400">{log.details || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
