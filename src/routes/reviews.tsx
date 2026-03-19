import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Star, Plus, X, Home, User } from 'lucide-react'
import { useApp, type Review } from '@/store/appStore'

export const Route = createFileRoute('/reviews')({
  component: ReviewsPage,
})

function StarRating({ rating, onRate }: { rating: number; onRate?: (r: number) => void }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onRate?.(s)}
          onMouseEnter={() => onRate && setHover(s)}
          onMouseLeave={() => onRate && setHover(0)}
          className={`${onRate ? 'cursor-pointer' : 'cursor-default'}`}
          disabled={!onRate}
        >
          <Star
            className={`w-4 h-4 ${s <= (hover || rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
          />
        </button>
      ))}
    </div>
  )
}

function ReviewsPage() {
  const navigate = useNavigate()
  const { currentUser, reviews, setReviews, properties, agreements, users } = useApp()
  const [filterRole, setFilterRole] = useState<string>('all')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ propertyId: '', targetId: '', rating: 0, comment: '' })

  useEffect(() => {
    if (!currentUser) navigate({ to: '/login' })
  }, [currentUser])

  if (!currentUser) return null

  const isAdmin = currentUser.role === 'admin'

  const visibleReviews = reviews.filter((r) => {
    if (!isAdmin && r.reviewerId !== currentUser.id && r.targetId !== currentUser.id) return false
    if (filterRole !== 'all' && r.reviewerRole !== filterRole) return false
    return true
  })

  const myAgreements = agreements.filter(
    (a) => a.ownerId === currentUser.id || a.tenantId === currentUser.id
  )

  const getPossibleTargets = (propId: string) => {
    const agr = myAgreements.find((a) => a.propertyId === propId)
    if (!agr) return []
    const targets = []
    if (agr.ownerId !== currentUser.id) {
      targets.push({ id: agr.ownerId, name: agr.ownerName, role: 'owner' as const })
    }
    if (agr.tenantId !== currentUser.id) {
      targets.push({ id: agr.tenantId, name: agr.tenantName, role: 'tenant' as const })
    }
    return targets
  }

  const handleSubmit = () => {
    if (!form.propertyId || !form.targetId || form.rating === 0) return
    const prop = properties.find((p) => p.id === form.propertyId)
    const targets = getPossibleTargets(form.propertyId)
    const target = targets.find((t) => t.id === form.targetId)
    if (!prop || !target) return
    const newReview: Review = {
      id: `r${Date.now()}`,
      propertyId: form.propertyId,
      propertyTitle: prop.title,
      reviewerId: currentUser.id,
      reviewerName: currentUser.name,
      reviewerRole: currentUser.role as 'owner' | 'tenant',
      targetId: form.targetId,
      targetName: target.name,
      targetRole: target.role,
      rating: form.rating,
      comment: form.comment,
      createdAt: new Date().toISOString().split('T')[0],
    }
    setReviews([...reviews, newReview])
    setShowModal(false)
    setForm({ propertyId: '', targetId: '', rating: 0, comment: '' })
  }

  const avgRating = visibleReviews.length > 0
    ? (visibleReviews.reduce((s, r) => s + r.rating, 0) / visibleReviews.length).toFixed(1)
    : 'N/A'

  const propMap = Object.fromEntries(myAgreements.map(a => [a.propertyId, a.propertyTitle]))

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {visibleReviews.length} reviews · Avg rating: <span className="text-amber-500 font-semibold">{avgRating}{avgRating !== 'N/A' && '★'}</span>
            </p>
          </div>
          {!isAdmin && (
            <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
              <Plus className="w-4 h-4" /> Write Review
            </button>
          )}
        </div>

        <div className="flex gap-2 mb-6">
          {['all', 'owner', 'tenant'].map(r => (
            <button key={r} onClick={() => setFilterRole(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterRole === r ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {r === 'all' ? 'All Reviews' : r === 'owner' ? 'From Owners' : 'From Tenants'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleReviews.map((rev) => (
            <div key={rev.id} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
              <div className="flex items-start gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${rev.reviewerRole === 'owner' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                  {rev.reviewerName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-900 text-sm">{rev.reviewerName}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${rev.reviewerRole === 'owner' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                      {rev.reviewerRole.charAt(0).toUpperCase() + rev.reviewerRole.slice(1)}
                    </span>
                  </div>
                  <StarRating rating={rev.rating} />
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0">{rev.createdAt}</span>
              </div>

              <p className="text-sm text-gray-700 leading-relaxed mb-3">"{rev.comment}"</p>

              <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Home className="w-3.5 h-3.5" />
                  <span>{rev.propertyTitle}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <User className="w-3.5 h-3.5" />
                  <span>Reviewed: <span className="font-medium text-gray-700">{rev.targetName}</span>
                    <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${rev.targetRole === 'owner' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'}`}>
                      {rev.targetRole}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          ))}
          {visibleReviews.length === 0 && (
            <div className="col-span-2 text-center py-16 text-gray-400 bg-white rounded-xl">
              <Star className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No reviews yet</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-900">Write a Review</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Property</label>
                <select value={form.propertyId} onChange={e => setForm({...form, propertyId: e.target.value, targetId: ''})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select property...</option>
                  {myAgreements.map(a => <option key={a.propertyId} value={a.propertyId}>{a.propertyTitle}</option>)}
                </select>
              </div>
              {form.propertyId && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Review For</label>
                  <select value={form.targetId} onChange={e => setForm({...form, targetId: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Select person...</option>
                    {getPossibleTargets(form.propertyId).map(t => <option key={t.id} value={t.id}>{t.name} ({t.role})</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">Rating</label>
                <StarRating rating={form.rating} onRate={r => setForm({...form, rating: r})} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Comment</label>
                <textarea value={form.comment} onChange={e => setForm({...form, comment: e.target.value})} rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Share your experience..." />
              </div>
            </div>
            <div className="px-6 py-4 border-t flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
              <button onClick={handleSubmit} disabled={!form.propertyId || !form.targetId || form.rating === 0} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed">Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
