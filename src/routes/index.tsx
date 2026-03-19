import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Bar, Doughnut, Line } from 'react-chartjs-2'
import { Building2, FileText, Star, AlertCircle, Users, TrendingUp } from 'lucide-react'
import { useApp } from '@/store/appStore'

ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement, PointElement,
  ArcElement, Title, Tooltip, Legend, Filler
)

export const Route = createFileRoute('/')({
  component: Dashboard,
})

function Dashboard() {
  const navigate = useNavigate()
  const { currentUser, properties, agreements, reviews, complaints, users } = useApp()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!currentUser) {
      navigate({ to: '/login' })
    }
  }, [currentUser])

  if (!currentUser) return null

  // Filter data based on role
  const isAdmin = currentUser.role === 'admin'
  const isOwner = currentUser.role === 'owner'

  const myProperties = isAdmin
    ? properties
    : properties.filter((p) => p.ownerId === currentUser.id || agreements.some(a => a.tenantId === currentUser.id && a.propertyId === p.id))

  const myAgreements = isAdmin
    ? agreements
    : agreements.filter((a) => a.ownerId === currentUser.id || a.tenantId === currentUser.id)

  const myReviews = isAdmin
    ? reviews
    : reviews.filter((r) => r.reviewerId === currentUser.id || r.targetId === currentUser.id)

  const myComplaints = isAdmin
    ? complaints
    : complaints.filter((c) => c.complainantId === currentUser.id)

  const stats = [
    { title: isAdmin ? 'Total Properties' : 'My Properties', value: isAdmin ? properties.length : myProperties.length, icon: Building2, color: 'bg-blue-500', sub: `${properties.filter(p => p.status === 'available').length} available` },
    { title: isAdmin ? 'Active Agreements' : 'My Agreements', value: myAgreements.filter(a => a.status === 'active').length, icon: FileText, color: 'bg-green-500', sub: `${myAgreements.filter(a => a.status === 'pending').length} pending` },
    { title: 'Reviews', value: myReviews.length, icon: Star, color: 'bg-amber-500', sub: `Avg ${myReviews.length > 0 ? (myReviews.reduce((s, r) => s + r.rating, 0) / myReviews.length).toFixed(1) : 'N/A'} rating` },
    { title: 'Complaints', value: myComplaints.length, icon: AlertCircle, color: 'bg-red-500', sub: `${myComplaints.filter(c => c.status === 'open').length} open` },
  ]

  if (isAdmin) {
    stats.push({ title: 'Total Users', value: users.length, icon: Users, color: 'bg-purple-500', sub: `${users.filter(u => u.role === 'owner').length} owners, ${users.filter(u => u.role === 'tenant').length} tenants` } as typeof stats[0])
  }

  // Chart data
  const propertyStatusData = {
    labels: ['Available', 'Rented', 'Maintenance'],
    datasets: [{
      data: [
        properties.filter(p => p.status === 'available').length,
        properties.filter(p => p.status === 'rented').length,
        properties.filter(p => p.status === 'maintenance').length,
      ],
      backgroundColor: ['rgba(16,185,129,0.8)', 'rgba(59,130,246,0.8)', 'rgba(245,158,11,0.8)'],
      borderWidth: 0,
    }],
  }

  const ratingDistData = {
    labels: ['1★', '2★', '3★', '4★', '5★'],
    datasets: [{
      label: 'Reviews',
      data: [1,2,3,4,5].map(r => reviews.filter(rv => rv.rating === r).length),
      backgroundColor: 'rgba(245,158,11,0.7)',
      borderRadius: 6,
    }],
  }

  const complaintStatusData = {
    labels: ['Open', 'In Progress', 'Resolved', 'Closed'],
    datasets: [{
      data: [
        complaints.filter(c => c.status === 'open').length,
        complaints.filter(c => c.status === 'in-progress').length,
        complaints.filter(c => c.status === 'resolved').length,
        complaints.filter(c => c.status === 'closed').length,
      ],
      backgroundColor: ['rgba(239,68,68,0.8)','rgba(245,158,11,0.8)','rgba(16,185,129,0.8)','rgba(107,114,128,0.8)'],
      borderWidth: 0,
    }],
  }

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const agreementTrend = {
    labels: months,
    datasets: [{
      label: 'Agreements',
      data: months.map((_, i) => agreements.filter(a => new Date(a.createdAt).getMonth() === i).length),
      borderColor: 'rgb(59,130,246)',
      backgroundColor: 'rgba(59,130,246,0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: 'rgb(59,130,246)',
    }],
  }

  const recentActivity = [
    ...agreements.slice(0,2).map(a => ({ icon: FileText, text: `Agreement: ${a.propertyTitle}`, sub: `${a.tenantName} · ${a.status}`, color: 'text-blue-600', bg: 'bg-blue-50' })),
    ...complaints.slice(0,2).map(c => ({ icon: AlertCircle, text: c.subject, sub: `${c.complainantName} · ${c.status}`, color: 'text-red-600', bg: 'bg-red-50' })),
    ...reviews.slice(0,2).map(r => ({ icon: Star, text: `Review by ${r.reviewerName}`, sub: `${r.rating}★ for ${r.targetName}`, color: 'text-amber-600', bg: 'bg-amber-50' })),
  ].slice(0, 5)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {currentUser.name}
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            {isAdmin ? 'Admin Dashboard — full platform overview' : `${currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)} Dashboard`}
          </p>
        </div>

        {/* Stat Cards */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 ${isAdmin ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-4 mb-8`}>
          {stats.map((stat) => (
            <div key={stat.title} className="bg-white rounded-xl shadow-sm p-5 flex items-start gap-4">
              <div className={`${stat.color} p-2.5 rounded-lg flex-shrink-0`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500 truncate">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-400 truncate">{stat.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        {mounted && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Property Status</h2>
              <div className="max-w-xs mx-auto">
                <Doughnut data={propertyStatusData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Review Ratings Distribution</h2>
              <Bar data={ratingDistData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }} />
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Agreement Trend (by month)</h2>
              <Line data={agreementTrend} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} />
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Complaint Status Breakdown</h2>
              <div className="max-w-xs mx-auto">
                <Doughnut data={complaintStatusData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
              </div>
            </div>
          </div>
        )}

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {recentActivity.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className={`${item.bg} p-2 rounded-lg`}>
                  <item.icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.text}</p>
                  <p className="text-xs text-gray-500">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
