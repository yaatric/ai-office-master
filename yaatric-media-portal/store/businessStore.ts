import { create } from 'zustand'
import { apiFetch } from '@/lib/api'

// ─── Types ────────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'pending_approval'
  | 'approved_upload'
  | 'processing'
  | 'preview_ready'
  | 'awaiting_payment'
  | 'payment_verified'
  | 'download_unlocked'
  | 'archived'

export interface ClientBrief {
  type: 'video' | 'photo'
  category: string
  duration_tier?: string
  quantity?: number
  estimated_price?: number
  included_revisions?: number
  tasks: string[]
  proxyNote: string
}

export interface Order {
  id: string
  client_id: string
  client_email?: string
  type: 'video' | 'photo'
  category: string
  tasks: string[]
  proxy_note?: string
  status: OrderStatus
  revision_count: number
  max_revisions: number
  created_at: string
  updated_at: string
}

export interface DiskUsageMonitor {
  total: string
  used: string
  free: string
  pct: number
}

export interface BusinessStoreState {
  // Client State
  myOrders: Order[]
  activeOrder: Order | null
  // Admin State
  pendingRequests: Order[]
  diskUsage: DiskUsageMonitor | null
  loading: boolean
  error: string | null
}

export interface BusinessStoreActions {
  // Client Actions
  submitBrief: (brief: ClientBrief) => Promise<{ success: boolean; orderId?: string; error?: string }>
  fetchMyOrders: () => Promise<void>
  fetchOrderStatus: (orderId: string) => Promise<void>

  // Admin Actions
  fetchPendingRequests: () => Promise<void>
  approveUpload: (orderId: string, pin?: string) => Promise<boolean>
  verifyPayment: (orderId: string, note?: string, pin?: string) => Promise<boolean>
  unlockDownload: (orderId: string, pin?: string) => Promise<boolean>
  fetchDiskUsage: () => Promise<void>

  setError: (msg: string | null) => void
}

// ─── Store Implementation ──────────────────────────────────────────────────────

export const useBusinessStore = create<BusinessStoreState & BusinessStoreActions>((set, get) => ({
  myOrders: [],
  activeOrder: null,
  pendingRequests: [],
  diskUsage: null,
  loading: false,
  error: null,

  setError: (msg) => set({ error: msg }),

  // 1. Submit Stage-1 Client Brief
  submitBrief: async (brief) => {
    set({ loading: true, error: null })
    try {
      const res = await apiFetch('/api/intake/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(brief),
      })
      const data = await res.json()
      set({ loading: false })

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit brief')
      }

      await get().fetchMyOrders()
      return { success: true, orderId: data.orderId }
    } catch (err: any) {
      set({ loading: false, error: err.message })
      return { success: false, error: err.message }
    }
  },

  // 2. Fetch Client's Orders
  fetchMyOrders: async () => {
    set({ loading: true })
    try {
      const res = await apiFetch('/api/intake/my-orders')
      const data = await res.json()
      if (res.ok) {
        set({ myOrders: data.orders || [], loading: false })
      } else {
        set({ loading: false })
      }
    } catch (err: any) {
      set({ loading: false, error: err.message })
    }
  },

  // 3. Fetch Single Order Status
  fetchOrderStatus: async (orderId) => {
    try {
      const res = await apiFetch(`/api/intake/status/${orderId}`)
      const data = await res.json()
      if (res.ok) {
        set({ activeOrder: data.order })
      }
    } catch (err: any) {
      console.error('Fetch order status error:', err)
    }
  },

  // 4. Fetch Admin Pending Request Queue
  fetchPendingRequests: async () => {
    set({ loading: true })
    try {
      const res = await apiFetch('/api/admin/pending-requests')
      const data = await res.json()
      if (res.ok) {
        set({ pendingRequests: data.pendingRequests || [], loading: false })
      } else {
        set({ loading: false })
      }
    } catch (err: any) {
      set({ loading: false, error: err.message })
    }
  },

  // 5. Admin Approves Stage-1 Upload Gate
  approveUpload: async (orderId, pin = '7890') => {
    set({ loading: true })
    try {
      const res = await apiFetch('/api/admin/approve-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, pin }),
      })
      const data = await res.json()
      set({ loading: false })

      if (res.ok) {
        await get().fetchPendingRequests()
        return true
      }
      throw new Error(data.error || 'Failed to approve upload gate')
    } catch (err: any) {
      set({ loading: false, error: err.message })
      return false
    }
  },

  // 6. Admin Verifies Manual Payment
  verifyPayment: async (orderId, note = '', pin = '7890') => {
    set({ loading: true })
    try {
      const res = await apiFetch('/api/admin/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, note, pin }),
      })
      const data = await res.json()
      set({ loading: false })

      if (res.ok) {
        return true
      }
      throw new Error(data.error || 'Failed to verify payment')
    } catch (err: any) {
      set({ loading: false, error: err.message })
      return false
    }
  },

  // 7. Admin Unlocks High-Res Clean Download
  unlockDownload: async (orderId, pin = '7890') => {
    set({ loading: true })
    try {
      const res = await apiFetch('/api/admin/unlock-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, pin }),
      })
      const data = await res.json()
      set({ loading: false })

      if (res.ok) {
        return true
      }
      throw new Error(data.error || 'Failed to unlock download')
    } catch (err: any) {
      set({ loading: false, error: err.message })
      return false
    }
  },

  // 8. Fetch Server Storage & Disk Usage Monitor
  fetchDiskUsage: async () => {
    try {
      const res = await apiFetch('/api/admin/upload-monitor')
      const data = await res.json()
      if (res.ok) {
        set({ diskUsage: data.diskUsage })
      }
    } catch (err: any) {
      console.error('Fetch disk usage error:', err)
    }
  },
}))
