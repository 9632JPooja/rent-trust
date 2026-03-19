import { Link, useRouterState } from '@tanstack/react-router'
import {
  Home,
  Building2,
  FileText,
  Star,
  AlertCircle,
  Users,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react'
import { useState } from 'react'
import { useApp } from '@/store/appStore'

const navItems = [
  { to: '/', label: 'Dashboard', icon: Home, roles: ['admin', 'owner', 'tenant'] },
  { to: '/properties', label: 'Properties', icon: Building2, roles: ['admin', 'owner', 'tenant'] },
  { to: '/agreements', label: 'Agreements', icon: FileText, roles: ['admin', 'owner', 'tenant'] },
  { to: '/reviews', label: 'Reviews', icon: Star, roles: ['admin', 'owner', 'tenant'] },
  { to: '/complaints', label: 'Complaints', icon: AlertCircle, roles: ['admin', 'owner', 'tenant'] },
  { to: '/users', label: 'User Management', icon: Users, roles: ['admin'] },
]

const roleColors: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700',
  owner: 'bg-blue-100 text-blue-700',
  tenant: 'bg-green-100 text-green-700',
}

export function Sidebar() {
  const { currentUser, setCurrentUser } = useApp()
  const [mobileOpen, setMobileOpen] = useState(false)
  const routerState = useRouterState()
  const pathname = routerState.location.pathname

  const visibleItems = navItems.filter(
    (item) => currentUser && item.roles.includes(currentUser.role)
  )

  const logout = () => {
    localStorage.removeItem('housepro_user')
    setCurrentUser(null)
    setMobileOpen(false)
  }

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm">HousePro</p>
            <p className="text-xs text-gray-500">Broker Platform</p>
          </div>
        </div>
      </div>

      {currentUser && (
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-600">
              {currentUser.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{currentUser.name}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColors[currentUser.role]}`}>
                {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
              </span>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const active = pathname === item.to
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
              {active && <ChevronRight className="w-4 h-4 ml-auto" />}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 w-full transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 bg-white shadow-md rounded-lg p-2"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/30"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`lg:hidden fixed left-0 top-0 h-full w-64 bg-white shadow-xl z-50 transition-transform ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <NavContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200 min-h-screen fixed left-0 top-0">
        <NavContent />
      </aside>
    </>
  )
}
