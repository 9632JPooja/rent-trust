import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Users, Search, Edit2, Trash2, X, Shield, Home, User as UserIcon } from 'lucide-react'
import { useApp, type User } from '@/store/appStore'

export const Route = createFileRoute('/users')({
  component: UsersPage,
})

const roleConfig = {
  admin: { color: 'bg-purple-100 text-purple-700', icon: Shield, label: 'Admin' },
  owner: { color: 'bg-blue-100 text-blue-700', icon: Home, label: 'Owner' },
  tenant: { color: 'bg-green-100 text-green-700', icon: UserIcon, label: 'Tenant' },
}

function UsersPage() {
  const navigate = useNavigate()
  const { currentUser, users, setUsers, properties, agreements, reviews, complaints } = useApp()
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState<string>('all')
  const [editUser, setEditUser] = useState<User | null>(null)
  const [form, setForm] = useState({ name: '', email: '', role: 'tenant', phone: '' })

  useEffect(() => {
    if (!currentUser) { navigate({ to: '/login' }); return }
    if (currentUser.role !== 'admin') navigate({ to: '/' })
  }, [currentUser])

  if (!currentUser || currentUser.role !== 'admin') return null

  const visibleUsers = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
    const matchRole = filterRole === 'all' || u.role === filterRole
    return matchSearch && matchRole
  })

  const openEdit = (u: User) => {
    setEditUser(u)
    setForm({ name: u.name, email: u.email, role: u.role, phone: u.phone || '' })
  }

  const handleSave = () => {
    if (!editUser) return
    setUsers(users.map(u => u.id === editUser.id ? { ...u, ...form, role: form.role as User['role'] } : u))
    setEditUser(null)
  }

  const handleDelete = (id: string) => {
    if (id === currentUser.id) { alert("You can't delete your own account."); return }
    if (confirm('Delete this user?')) {
      setUsers(users.filter(u => u.id !== id))
    }
  }

  const getUserStats = (userId: string) => ({
    properties: properties.filter(p => p.ownerId === userId).length,
    agreements: agreements.filter(a => a.ownerId === userId || a.tenantId === userId).length,
    reviews: reviews.filter(r => r.reviewerId === userId).length,
    complaints: complaints.filter(c => c.complainantId === userId).length,
  })

  const roleCounts = {
    admin: users.filter(u => u.role === 'admin').length,
    owner: users.filter(u => u.role === 'owner').length,
    tenant: users.filter(u => u.role === 'tenant').length,
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">{users.length} total users</p>
        </div>

        {/* Role summary */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {(['admin', 'owner', 'tenant'] as const).map(r => {
            const cfg = roleConfig[r]
            const Icon = cfg.icon
            return (
              <div key={r} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
                <div className={`p-2.5 rounded-lg ${r === 'admin' ? 'bg-purple-50' : r === 'owner' ? 'bg-blue-50' : 'bg-green-50'}`}>
                  <Icon className={`w-5 h-5 ${r === 'admin' ? 'text-purple-600' : r === 'owner' ? 'text-blue-600' : 'text-green-600'}`} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{cfg.label}s</p>
                  <p className="text-xl font-bold text-gray-900">{roleCounts[r]}</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-2">
            {['all', 'admin', 'owner', 'tenant'].map(r => (
              <button key={r} onClick={() => setFilterRole(r)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${filterRole === r ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Users table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">User</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Role</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 hidden sm:table-cell">Phone</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 hidden md:table-cell">Activity</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 hidden lg:table-cell">Joined</th>
                  <th className="text-right text-xs font-semibold text-gray-500 px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {visibleUsers.map(u => {
                  const cfg = roleConfig[u.role]
                  const stats = getUserStats(u.id)
                  return (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-bold text-gray-600 flex-shrink-0">
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{u.name}</p>
                            <p className="text-xs text-gray-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg.color}`}>{cfg.label}</span>
                      </td>
                      <td className="px-5 py-3 hidden sm:table-cell text-xs text-gray-500">{u.phone || '-'}</td>
                      <td className="px-5 py-3 hidden md:table-cell">
                        <div className="flex gap-3 text-xs text-gray-500">
                          {u.role === 'owner' && <span>{stats.properties} props</span>}
                          <span>{stats.agreements} agr</span>
                          <span>{stats.reviews} rev</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 hidden lg:table-cell text-xs text-gray-500">{u.createdAt}</td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openEdit(u)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {u.id !== currentUser.id && (
                            <button onClick={() => handleDelete(u.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {visibleUsers.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No users found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {editUser && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-900">Edit User</h2>
              <button onClick={() => setEditUser(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
                <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Phone</label>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Role</label>
                <select value={form.role} onChange={e => setForm({...form, role: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="admin">Admin</option>
                  <option value="owner">Owner</option>
                  <option value="tenant">Tenant</option>
                </select>
              </div>
            </div>
            <div className="px-6 py-4 border-t flex justify-end gap-3">
              <button onClick={() => setEditUser(null)} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
              <button onClick={handleSave} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
