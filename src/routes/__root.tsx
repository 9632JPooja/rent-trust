import { HeadContent, Scripts, createRootRoute, Outlet } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import '../styles.css'
import {
  AppContext,
  mockUsers,
  mockProperties,
  mockAgreements,
  mockReviews,
  mockComplaints,
  useApp,
  type User,
  type Property,
  type Agreement,
  type Review,
  type Complaint,
} from '@/store/appStore'
import { Sidebar } from '@/components/Sidebar'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'HousePro - Broker Platform' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <AppProvider>{children}</AppProvider>
        <Scripts />
      </body>
    </html>
  )
}

function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUserState] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>(mockUsers)
  const [properties, setProperties] = useState<Property[]>(mockProperties)
  const [agreements, setAgreements] = useState<Agreement[]>(mockAgreements)
  const [reviews, setReviews] = useState<Review[]>(mockReviews)
  const [complaints, setComplaints] = useState<Complaint[]>(mockComplaints)

  useEffect(() => {
    const saved = localStorage.getItem('housepro_user')
    if (saved) {
      try {
        setCurrentUserState(JSON.parse(saved))
      } catch {
        localStorage.removeItem('housepro_user')
      }
    }
  }, [])

  const setCurrentUser = (user: User | null) => {
    setCurrentUserState(user)
    if (user) {
      localStorage.setItem('housepro_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('housepro_user')
    }
  }

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        users,
        setUsers,
        properties,
        setProperties,
        agreements,
        setAgreements,
        reviews,
        setReviews,
        complaints,
        setComplaints,
      }}
    >
      <AppShell>{children}</AppShell>
    </AppContext.Provider>
  )
}

function AppShell({ children }: { children: React.ReactNode }) {
  const { currentUser } = useApp()
  return (
    <div className="flex min-h-screen bg-gray-50">
      {currentUser && <Sidebar />}
      <main className={`flex-1 ${currentUser ? 'lg:ml-64' : ''}`}>
        {children}
      </main>
    </div>
  )
}
