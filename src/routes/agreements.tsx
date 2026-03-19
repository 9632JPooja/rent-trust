import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { FileText, Plus, CheckCircle, Clock, XCircle, AlertCircle, X } from 'lucide-react'
import { useApp, type Agreement } from '@/store/appStore'

export const Route = createFileRoute('/agreements')({
  component: AgreementsPage,
})

const statusConfig = {
  pending: { color: 'bg-amber-100 text-amber-700', icon: Clock, label: 'Pending' },
  active: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Active' },
  expired: { color: 'bg-gray-100 text-gray-700', icon: XCircle, label: 'Expired' },
  terminated: { color: 'bg-red-100 text-red-700', icon: AlertCircle, label: 'Terminated' },
}

function AgreementsPage() {
  const navigate = useNavigate()
  const { currentUser, agreements, setAgreements, properties, users } = useApp()
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [showModal, setShowModal] = useState(false)
  const [selectedAgreement, setSelectedAgreement] = useState<Agreement | null>(null)
  const [form, setForm] = useState({ propertyId: '', tenantId: '', startDate: '', endDate: '', rentAmount: '' })

  useEffect(() => {
    if (!currentUser) navigate({ to: '/login' })
  }, [currentUser])

  if (!currentUser) return null

  const isAdmin = currentUser.role === 'admin'
  const isOwner = currentUser.role === 'owner'
  const isTenant = currentUser.role === 'tenant'

  const visibleAgreements = agreements.filter((a) => {
    if (!isAdmin) {
      if (isOwner && a.ownerId !== currentUser.id) return false
      if (isTenant && a.tenantId !== currentUser.id) return false
    }
    return filterStatus === 'all' || a.status === filterStatus
  })

  const handleVerify = (id: string) => {
    setAgreements(agreements.map(a =>
      a.id === id ? { ...a, status: 'active', verifiedAt: new Date().toISOString().split('T')[0] } : a
    ))
    setSelectedAgreement(null)
  }

  const handleTerminate = (id: string) => {
    if (confirm('Terminate this agreement?')) {
      setAgreements(agreements.map(a => a.id === id ? { ...a, status: 'terminated' } : a))
      setSelectedAgreement(null)
    }
  }

  const handleCreate = () => {
    if (!form.propertyId || !form.tenantId || !form.startDate || !form.endDate || !form.rentAmount) return
    const prop = properties.find(p => p.id === form.propertyId)
    const tenant = users.find(u => u.id === form.tenantId)
    if (!prop || !tenant) return
    const newAgreement: Agreement = {
      id: `a${Date.now()}`,
      propertyId: form.propertyId,
      propertyTitle: prop.title,
      ownerId: prop.ownerId,
      ownerName: prop.ownerName,
      tenantId: form.tenantId,
      tenantName: tenant.name,
      startDate: form.startDate,
      endDate: form.endDate,
      rentAmount: Number(form.rentAmount),
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0],
    }
    setAgreements([...agreements, newAgreement])
    setShowModal(false)
    setForm({ propertyId: '', tenantId: '', startDate: '', endDate: '', rentAmount: '' })
  }

  const myProperties = properties.filter(p => isAdmin || p.ownerId === currentUser.id)
  const tenants = users.filter(u => u.role === 'tenant')

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Rental Agreements</h1>
            <p className="text-sm text-gray-500 mt-0.5">{visibleAgreements.length} agreements</p>
          </div>
          {(isAdmin || isOwner) && (
            <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
              <Plus className="w-4 h-4" /> New Agreement
            </button>
          )}
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {['all', 'pending', 'active', 'expired', 'terminated'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterStatus === s ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
              {s !== 'all' && <span className="ml-1.5 opacity-70">{agreements.filter(a => a.status === s).length}</span>}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {visibleAgreements.map((a) => {
            const cfg = statusConfig[a.status]
            const StatusIcon = cfg.icon
            return (
              <div key={a.id} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedAgreement(a)}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      <h3 className="font-semibold text-gray-900 text-sm truncate">{a.propertyTitle}</h3>
                    </div>
                    <div className="text-xs text-gray-500 space-y-0.5">
                      <p>Owner: <span className="text-gray-700 font-medium">{a.ownerName}</span> · Tenant: <span className="text-gray-700 font-medium">{a.tenantName}</span></p>
                      <p>{a.startDate} → {a.endDate} · <span className="text-blue-600 font-medium">${a.rentAmount.toLocaleString()}/mo</span></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${cfg.color}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {cfg.label}
                    </span>
                    {a.verifiedAt && <span className="text-xs text-gray-400">Verified: {a.verifiedAt}</span>}
                  </div>
                </div>
              </div>
            )
          })}
          {visibleAgreements.length === 0 && (
            <div className="text-center py-16 text-gray-400 bg-white rounded-xl">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No agreements found</p>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedAgreement && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setSelectedAgreement(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-900">Agreement Details</h2>
              <button onClick={() => setSelectedAgreement(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-xs text-gray-500">Property</p><p className="font-medium">{selectedAgreement.propertyTitle}</p></div>
                <div><p className="text-xs text-gray-500">Status</p><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusConfig[selectedAgreement.status].color}`}>{selectedAgreement.status}</span></div>
                <div><p className="text-xs text-gray-500">Owner</p><p className="font-medium">{selectedAgreement.ownerName}</p></div>
                <div><p className="text-xs text-gray-500">Tenant</p><p className="font-medium">{selectedAgreement.tenantName}</p></div>
                <div><p className="text-xs text-gray-500">Start Date</p><p className="font-medium">{selectedAgreement.startDate}</p></div>
                <div><p className="text-xs text-gray-500">End Date</p><p className="font-medium">{selectedAgreement.endDate}</p></div>
                <div><p className="text-xs text-gray-500">Monthly Rent</p><p className="font-bold text-blue-600">${selectedAgreement.rentAmount.toLocaleString()}</p></div>
                <div><p className="text-xs text-gray-500">Created</p><p className="font-medium">{selectedAgreement.createdAt}</p></div>
              </div>
              {selectedAgreement.verifiedAt && (
                <div className="mt-2 p-3 bg-green-50 rounded-lg flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-xs text-green-700">Verified on {selectedAgreement.verifiedAt}</span>
                </div>
              )}
            </div>
            {(isAdmin || isOwner) && (
              <div className="px-6 py-4 border-t flex gap-3 justify-end">
                {selectedAgreement.status === 'pending' && (
                  <button onClick={() => handleVerify(selectedAgreement.id)} className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" /> Verify & Activate
                  </button>
                )}
                {selectedAgreement.status === 'active' && (
                  <button onClick={() => handleTerminate(selectedAgreement.id)} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium">
                    Terminate
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-900">New Rental Agreement</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Property</label>
                <select value={form.propertyId} onChange={e => setForm({...form, propertyId: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select property...</option>
                  {myProperties.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tenant</label>
                <select value={form.tenantId} onChange={e => setForm({...form, tenantId: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select tenant...</option>
                  {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Start Date</label>
                  <input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">End Date</label>
                  <input type="date" value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Monthly Rent ($)</label>
                <input type="number" value={form.rentAmount} onChange={e => setForm({...form, rentAmount: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="px-6 py-4 border-t flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
              <button onClick={handleCreate} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
