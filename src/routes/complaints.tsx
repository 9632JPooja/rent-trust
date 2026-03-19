import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { AlertCircle, Plus, X, CheckCircle, Clock, RotateCcw } from 'lucide-react'
import { useApp, type Complaint } from '@/store/appStore'

export const Route = createFileRoute('/complaints')({
  component: ComplaintsPage,
})

const statusConfig = {
  open: { color: 'bg-red-100 text-red-700', label: 'Open' },
  'in-progress': { color: 'bg-amber-100 text-amber-700', label: 'In Progress' },
  resolved: { color: 'bg-green-100 text-green-700', label: 'Resolved' },
  closed: { color: 'bg-gray-100 text-gray-600', label: 'Closed' },
}

const priorityConfig = {
  low: { color: 'bg-gray-100 text-gray-600', label: 'Low' },
  medium: { color: 'bg-blue-100 text-blue-700', label: 'Medium' },
  high: { color: 'bg-red-100 text-red-700', label: 'High' },
}

function ComplaintsPage() {
  const navigate = useNavigate()
  const { currentUser, complaints, setComplaints, properties, agreements } = useApp()
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [showModal, setShowModal] = useState(false)
  const [selected, setSelected] = useState<Complaint | null>(null)
  const [form, setForm] = useState({ propertyId: '', subject: '', description: '', priority: 'medium' })

  useEffect(() => {
    if (!currentUser) navigate({ to: '/login' })
  }, [currentUser])

  if (!currentUser) return null

  const isAdmin = currentUser.role === 'admin'

  const visibleComplaints = complaints.filter((c) => {
    if (!isAdmin && c.complainantId !== currentUser.id) return false
    return filterStatus === 'all' || c.status === filterStatus
  })

  const updateStatus = (id: string, status: Complaint['status']) => {
    setComplaints(complaints.map(c =>
      c.id === id ? { ...c, status, updatedAt: new Date().toISOString().split('T')[0] } : c
    ))
    setSelected(prev => prev ? { ...prev, status, updatedAt: new Date().toISOString().split('T')[0] } : null)
  }

  const handleSubmit = () => {
    if (!form.propertyId || !form.subject || !form.description) return
    const prop = properties.find(p => p.id === form.propertyId)
    if (!prop) return
    const newComplaint: Complaint = {
      id: `c${Date.now()}`,
      propertyId: form.propertyId,
      propertyTitle: prop.title,
      complainantId: currentUser.id,
      complainantName: currentUser.name,
      complainantRole: currentUser.role as 'owner' | 'tenant',
      subject: form.subject,
      description: form.description,
      status: 'open',
      priority: form.priority as Complaint['priority'],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    }
    setComplaints([...complaints, newComplaint])
    setShowModal(false)
    setForm({ propertyId: '', subject: '', description: '', priority: 'medium' })
  }

  const myAgreements = agreements.filter(
    a => a.ownerId === currentUser.id || a.tenantId === currentUser.id
  )
  const myPropertyIds = new Set(myAgreements.map(a => a.propertyId))
  const myProperties = properties.filter(p => myPropertyIds.has(p.id) || (currentUser.role === 'owner' && p.ownerId === currentUser.id))

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Complaints</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {visibleComplaints.filter(c => c.status === 'open').length} open · {visibleComplaints.length} total
            </p>
          </div>
          {!isAdmin && (
            <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
              <Plus className="w-4 h-4" /> File Complaint
            </button>
          )}
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {['all', 'open', 'in-progress', 'resolved', 'closed'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterStatus === s ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {s === 'all' ? 'All' : statusConfig[s as keyof typeof statusConfig]?.label}
              {s !== 'all' && <span className="ml-1.5 opacity-70">{complaints.filter(c => c.status === s).length}</span>}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {visibleComplaints.map((c) => (
            <div key={c.id} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelected(c)}>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 mb-1">
                    <AlertCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${c.status === 'open' ? 'text-red-500' : c.status === 'in-progress' ? 'text-amber-500' : 'text-green-500'}`} />
                    <h3 className="font-semibold text-gray-900 text-sm">{c.subject}</h3>
                  </div>
                  <p className="text-xs text-gray-500 ml-6 line-clamp-2">{c.description}</p>
                  <div className="flex items-center gap-3 mt-2 ml-6 text-xs text-gray-400">
                    <span>{c.propertyTitle}</span>
                    <span>·</span>
                    <span>{c.complainantName} ({c.complainantRole})</span>
                    <span>·</span>
                    <span>{c.createdAt}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${priorityConfig[c.priority].color}`}>
                    {priorityConfig[c.priority].label}
                  </span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusConfig[c.status].color}`}>
                    {statusConfig[c.status].label}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {visibleComplaints.length === 0 && (
            <div className="text-center py-16 text-gray-400 bg-white rounded-xl">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No complaints found</p>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-900">Complaint Details</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Subject</p>
                <p className="font-semibold text-gray-900">{selected.subject}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Description</p>
                <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">{selected.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-xs text-gray-500">Property</p><p className="font-medium">{selected.propertyTitle}</p></div>
                <div><p className="text-xs text-gray-500">Filed By</p><p className="font-medium">{selected.complainantName} <span className="text-xs text-gray-400">({selected.complainantRole})</span></p></div>
                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusConfig[selected.status].color}`}>{statusConfig[selected.status].label}</span>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Priority</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityConfig[selected.priority].color}`}>{priorityConfig[selected.priority].label}</span>
                </div>
                <div><p className="text-xs text-gray-500">Created</p><p className="font-medium">{selected.createdAt}</p></div>
                <div><p className="text-xs text-gray-500">Updated</p><p className="font-medium">{selected.updatedAt}</p></div>
              </div>
            </div>
            {isAdmin && (
              <div className="px-6 py-4 border-t">
                <p className="text-xs text-gray-500 mb-3 font-medium">Update Status</p>
                <div className="flex gap-2 flex-wrap">
                  {selected.status !== 'in-progress' && <button onClick={() => updateStatus(selected.id, 'in-progress')} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 font-medium"><RotateCcw className="w-3.5 h-3.5" />In Progress</button>}
                  {selected.status !== 'resolved' && <button onClick={() => updateStatus(selected.id, 'resolved')} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-green-100 text-green-700 rounded-lg hover:bg-green-200 font-medium"><CheckCircle className="w-3.5 h-3.5" />Resolve</button>}
                  {selected.status !== 'closed' && <button onClick={() => updateStatus(selected.id, 'closed')} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 font-medium"><X className="w-3.5 h-3.5" />Close</button>}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Submit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-900">File a Complaint</h2>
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
                <label className="block text-xs font-medium text-gray-700 mb-1">Subject</label>
                <input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Brief subject" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={4} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Describe the issue in detail..." />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Priority</label>
                <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div className="px-6 py-4 border-t flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
              <button onClick={handleSubmit} disabled={!form.propertyId || !form.subject || !form.description} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50">Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
