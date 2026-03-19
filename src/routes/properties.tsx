import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Building2, Plus, Search, MapPin, Bed, Bath, Square, Edit2, Trash2, X } from 'lucide-react'
import { useApp, type Property } from '@/store/appStore'

export const Route = createFileRoute('/properties')({
  component: PropertiesPage,
})

const statusColors = {
  available: 'bg-green-100 text-green-700',
  rented: 'bg-blue-100 text-blue-700',
  maintenance: 'bg-amber-100 text-amber-700',
}

function PropertiesPage() {
  const navigate = useNavigate()
  const { currentUser, properties, setProperties } = useApp()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [showModal, setShowModal] = useState(false)
  const [editProp, setEditProp] = useState<Property | null>(null)
  const [form, setForm] = useState({ title: '', address: '', city: '', rent: '', bedrooms: '', bathrooms: '', area: '', status: 'available', description: '' })

  useEffect(() => {
    if (!currentUser) navigate({ to: '/login' })
  }, [currentUser])

  if (!currentUser) return null

  const isAdmin = currentUser.role === 'admin'
  const isOwner = currentUser.role === 'owner'

  const canManage = isAdmin || isOwner

  const visibleProps = properties.filter((p) => {
    if (!isAdmin && isOwner && p.ownerId !== currentUser.id) return false
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.city.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || p.status === filterStatus
    return matchSearch && matchStatus
  })

  const openAdd = () => {
    setEditProp(null)
    setForm({ title: '', address: '', city: '', rent: '', bedrooms: '', bathrooms: '', area: '', status: 'available', description: '' })
    setShowModal(true)
  }

  const openEdit = (p: Property) => {
    setEditProp(p)
    setForm({ title: p.title, address: p.address, city: p.city, rent: String(p.rent), bedrooms: String(p.bedrooms), bathrooms: String(p.bathrooms), area: String(p.area), status: p.status, description: p.description })
    setShowModal(true)
  }

  const handleSave = () => {
    if (!form.title || !form.address || !form.city || !form.rent) return
    if (editProp) {
      setProperties(properties.map(p => p.id === editProp.id ? { ...p, ...form, rent: Number(form.rent), bedrooms: Number(form.bedrooms), bathrooms: Number(form.bathrooms), area: Number(form.area) } : p))
    } else {
      const newProp: Property = {
        id: `p${Date.now()}`,
        title: form.title,
        address: form.address,
        city: form.city,
        rent: Number(form.rent),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        area: Number(form.area),
        status: form.status as Property['status'],
        ownerId: currentUser.id,
        ownerName: currentUser.name,
        description: form.description,
        createdAt: new Date().toISOString().split('T')[0],
      }
      setProperties([...properties, newProp])
    }
    setShowModal(false)
  }

  const handleDelete = (id: string) => {
    if (confirm('Delete this property?')) {
      setProperties(properties.filter(p => p.id !== id))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Properties</h1>
            <p className="text-sm text-gray-500 mt-0.5">{visibleProps.length} properties found</p>
          </div>
          {canManage && (
            <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
              <Plus className="w-4 h-4" /> Add Property
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search by title or city..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="rented">Rented</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleProps.map((p) => (
            <div key={p.id} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-shadow">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-100 h-36 flex items-center justify-center">
                <Building2 className="w-14 h-14 text-blue-300" />
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900 text-sm leading-tight">{p.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ml-2 flex-shrink-0 ${statusColors[p.status]}`}>
                    {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-gray-500 text-xs mb-3">
                  <MapPin className="w-3 h-3" />
                  <span>{p.address}, {p.city}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-600 mb-3">
                  <span className="flex items-center gap-1"><Bed className="w-3 h-3" />{p.bedrooms} bd</span>
                  <span className="flex items-center gap-1"><Bath className="w-3 h-3" />{p.bathrooms} ba</span>
                  <span className="flex items-center gap-1"><Square className="w-3 h-3" />{p.area} sq ft</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-blue-600 font-bold text-base">${p.rent.toLocaleString()}<span className="text-xs text-gray-400 font-normal">/mo</span></span>
                  {(isAdmin || (isOwner && p.ownerId === currentUser.id)) && (
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">Owner: {p.ownerName}</p>
              </div>
            </div>
          ))}
          {visibleProps.length === 0 && (
            <div className="col-span-3 text-center py-16 text-gray-400">
              <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No properties found</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-900">{editProp ? 'Edit Property' : 'Add Property'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Title</label>
                  <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Property title" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Address</label>
                  <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Street address" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">City</label>
                  <input value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Monthly Rent ($)</label>
                  <input type="number" value={form.rent} onChange={e => setForm({...form, rent: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Bedrooms</label>
                  <input type="number" value={form.bedrooms} onChange={e => setForm({...form, bedrooms: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Bathrooms</label>
                  <input type="number" value={form.bathrooms} onChange={e => setForm({...form, bathrooms: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Area (sq ft)</label>
                  <input type="number" value={form.area} onChange={e => setForm({...form, area: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                  <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="available">Available</option>
                    <option value="rented">Rented</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Cancel</button>
              <button onClick={handleSave} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
