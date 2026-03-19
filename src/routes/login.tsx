import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Building2, Eye, EyeOff } from 'lucide-react'
import { useApp, authAccounts, mockUsers } from '@/store/appStore'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const { setCurrentUser, currentUser } = useApp()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState<'owner' | 'tenant'>('tenant')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')

  if (currentUser) {
    navigate({ to: '/' })
    return null
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const account = authAccounts.find(
      (a) => a.email === email && a.password === password
    )
    if (!account) {
      setError('Invalid email or password.')
      return
    }
    const user = mockUsers.find((u) => u.id === account.userId)
    if (!user) {
      setError('User not found.')
      return
    }
    setCurrentUser(user)
    navigate({ to: '/' })
  }

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!name || !email || !password) {
      setError('All fields are required.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    const newUser = {
      id: `u${Date.now()}`,
      name,
      email,
      role,
      createdAt: new Date().toISOString().split('T')[0],
    }
    setCurrentUser(newUser)
    navigate({ to: '/' })
  }

  const demoAccounts = [
    { label: 'Admin', email: 'admin@housepro.com', password: 'admin123', color: 'bg-purple-100 text-purple-700' },
    { label: 'Owner', email: 'alice@email.com', password: 'owner123', color: 'bg-blue-100 text-blue-700' },
    { label: 'Tenant', email: 'carol@email.com', password: 'tenant123', color: 'bg-green-100 text-green-700' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4 shadow-lg">
            <Building2 className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">HousePro</h1>
          <p className="text-gray-500 mt-1">Broker Platform</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
            <button
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${mode === 'login' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setMode('login')}
            >
              Sign In
            </button>
            <button
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${mode === 'register' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setMode('register')}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="John Doe"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'owner' | 'tenant')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="tenant">Tenant</option>
                  <option value="owner">Property Owner</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-6">
              <p className="text-xs text-gray-500 text-center mb-3">Quick demo access:</p>
              <div className="flex gap-2">
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.label}
                    onClick={() => {
                      setEmail(acc.email)
                      setPassword(acc.password)
                    }}
                    className={`flex-1 text-xs py-1.5 px-2 rounded-md font-medium ${acc.color} transition-opacity hover:opacity-80`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
