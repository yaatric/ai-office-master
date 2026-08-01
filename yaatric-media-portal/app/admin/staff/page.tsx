'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Users,
  UserPlus,
  Trash2,
  CheckCircle2,
  ShieldAlert,
  Loader2,
  CreditCard,
  UserCheck,
  FileText,
} from 'lucide-react'

interface StaffMember {
  id: string
  name: string
  email: string
  role: string
  status: string
  created_at: string
}

export default function StaffManagementPage() {
  const [staffList, setStaffList] = useState<StaffMember[]>([])
  const [loading, setLoading] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)

  const [nameInput, setNameInput] = useState('')
  const [emailInput, setEmailInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [pinInput, setPinInput] = useState('7890')

  const fetchStaffList = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/staff')
      const data = await res.json()
      if (res.ok) {
        setStaffList(data.staff || [])
      }
    } catch (err) {
      console.error('Fetch staff error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStaffList()
  }, [])

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nameInput || !emailInput || !passwordInput) {
      return alert('Please fill in name, email, and password')
    }

    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameInput,
          email: emailInput,
          password: passwordInput,
          pin: pinInput,
        }),
      })

      const data = await res.json()
      if (res.ok) {
        alert(`Staff Admin ${emailInput} added successfully!`)
        setShowAddModal(false)
        setNameInput('')
        setEmailInput('')
        setPasswordInput('')
        fetchStaffList()
      } else {
        alert(data.error || 'Failed to add staff admin')
      }
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleDeactivateStaff = async (id: string, email: string) => {
    if (!confirm(`Are you sure you want to deactivate staff admin access for ${email}?`)) return

    try {
      const res = await fetch(`/api/admin/staff/${id}`, { method: 'DELETE' })
      if (res.ok) {
        alert(`Deactivated ${email}`)
        fetchStaffList()
      }
    } catch (err: any) {
      alert(err.message)
    }
  }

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
              <p className="text-xs text-zinc-500">Staff Admin Access & Role Management</p>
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
              className="px-3.5 py-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold flex items-center gap-2"
            >
              <Users size={14} /> Staff
            </Link>
            <Link
              href="/admin/audit"
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <FileText size={14} /> Audit Trail
            </Link>
          </div>
        </div>
      </header>

      {/* Main Staff Management Content */}
      <div className="max-w-6xl mx-auto w-full px-6 py-8 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-amber-400" />
            <h2 className="text-sm font-bold text-white">Staff Admin Accounts ({staffList.length})</h2>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-amber-600/20"
          >
            <UserPlus size={16} /> Add New Staff Admin
          </button>
        </div>

        {/* Staff Table */}
        <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950/80 border-b border-white/10 text-zinc-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Email ID</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {staffList.map((member) => (
                <tr key={member.id} className="hover:bg-zinc-800/40 transition-colors">
                  <td className="px-5 py-3.5 font-bold text-white">{member.name}</td>
                  <td className="px-5 py-3.5 font-mono text-zinc-300">{member.email}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded font-mono font-bold text-[10px] uppercase ${
                        member.role === 'owner'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-violet-500/10 text-violet-400 border border-violet-500/20'
                      }`}
                    >
                      {member.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        member.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-red-500/10 text-red-400'
                      }`}
                    >
                      {member.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    {member.role !== 'owner' && member.status === 'active' && (
                      <button
                        onClick={() => handleDeactivateStaff(member.id, member.email)}
                        className="text-red-400 hover:text-red-300 font-semibold text-xs flex items-center gap-1"
                      >
                        <Trash2 size={14} /> Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Staff Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-white/10 rounded-3xl p-6 max-w-md w-full flex flex-col gap-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <UserPlus size={18} className="text-amber-400" /> Add Staff Admin
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-zinc-500 hover:text-white text-xs"
                >
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleAddStaff} className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-bold text-zinc-400">Staff Full Name</label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full mt-1 bg-zinc-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-400">Staff Email ID</label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="rahul@yaatricmedia.com"
                    className="w-full mt-1 bg-zinc-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-400">Login Password</label>
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full mt-1 bg-zinc-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-400">Secret 4-Digit PIN</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="7890"
                    className="w-full mt-1 bg-zinc-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition-all shadow-lg shadow-amber-600/20"
                >
                  Create Staff Admin Account
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
