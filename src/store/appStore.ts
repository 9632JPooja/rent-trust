import { createContext, useContext } from 'react'

export type UserRole = 'admin' | 'owner' | 'tenant'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  phone?: string
  createdAt: string
}

export interface Property {
  id: string
  title: string
  address: string
  city: string
  rent: number
  bedrooms: number
  bathrooms: number
  area: number
  status: 'available' | 'rented' | 'maintenance'
  ownerId: string
  ownerName: string
  images?: string[]
  description: string
  createdAt: string
}

export interface Agreement {
  id: string
  propertyId: string
  propertyTitle: string
  ownerId: string
  ownerName: string
  tenantId: string
  tenantName: string
  startDate: string
  endDate: string
  rentAmount: number
  status: 'pending' | 'active' | 'expired' | 'terminated'
  verifiedAt?: string
  createdAt: string
}

export interface Review {
  id: string
  propertyId: string
  propertyTitle: string
  reviewerId: string
  reviewerName: string
  reviewerRole: 'owner' | 'tenant'
  targetId: string
  targetName: string
  targetRole: 'owner' | 'tenant'
  rating: number
  comment: string
  createdAt: string
}

export interface Complaint {
  id: string
  propertyId: string
  propertyTitle: string
  complainantId: string
  complainantName: string
  complainantRole: 'owner' | 'tenant'
  subject: string
  description: string
  status: 'open' | 'in-progress' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high'
  createdAt: string
  updatedAt: string
}

// Mock Data
export const mockUsers: User[] = [
  { id: 'u1', name: 'Admin User', email: 'admin@housepro.com', role: 'admin', phone: '555-0100', createdAt: '2024-01-01' },
  { id: 'u2', name: 'Alice Johnson', email: 'alice@email.com', role: 'owner', phone: '555-0101', createdAt: '2024-01-15' },
  { id: 'u3', name: 'Bob Smith', email: 'bob@email.com', role: 'owner', phone: '555-0102', createdAt: '2024-02-01' },
  { id: 'u4', name: 'Carol Davis', email: 'carol@email.com', role: 'tenant', phone: '555-0103', createdAt: '2024-02-10' },
  { id: 'u5', name: 'David Lee', email: 'david@email.com', role: 'tenant', phone: '555-0104', createdAt: '2024-03-01' },
  { id: 'u6', name: 'Emma Wilson', email: 'emma@email.com', role: 'tenant', phone: '555-0105', createdAt: '2024-03-15' },
  { id: 'u7', name: 'Frank Miller', email: 'frank@email.com', role: 'owner', phone: '555-0106', createdAt: '2024-04-01' },
]

export const mockProperties: Property[] = [
  { id: 'p1', title: 'Modern Downtown Apartment', address: '123 Main St, Apt 4B', city: 'New York', rent: 2500, bedrooms: 2, bathrooms: 1, area: 850, status: 'rented', ownerId: 'u2', ownerName: 'Alice Johnson', description: 'Beautiful modern apartment in the heart of downtown.', createdAt: '2024-01-20' },
  { id: 'p2', title: 'Suburban Family Home', address: '456 Oak Ave', city: 'Brooklyn', rent: 3200, bedrooms: 4, bathrooms: 2, area: 1800, status: 'available', ownerId: 'u2', ownerName: 'Alice Johnson', description: 'Spacious family home with large backyard.', createdAt: '2024-02-05' },
  { id: 'p3', title: 'Cozy Studio Loft', address: '789 Pine St', city: 'Manhattan', rent: 1800, bedrooms: 0, bathrooms: 1, area: 450, status: 'rented', ownerId: 'u3', ownerName: 'Bob Smith', description: 'Trendy studio loft in prime location.', createdAt: '2024-02-15' },
  { id: 'p4', title: 'Luxury Penthouse', address: '321 Sky Tower, PH1', city: 'New York', rent: 8500, bedrooms: 3, bathrooms: 3, area: 2200, status: 'available', ownerId: 'u7', ownerName: 'Frank Miller', description: 'Premium penthouse with panoramic city views.', createdAt: '2024-03-01' },
  { id: 'p5', title: 'Waterfront Condo', address: '654 Harbor Blvd', city: 'Queens', rent: 3800, bedrooms: 2, bathrooms: 2, area: 1100, status: 'maintenance', ownerId: 'u3', ownerName: 'Bob Smith', description: 'Stunning waterfront views with modern amenities.', createdAt: '2024-03-10' },
  { id: 'p6', title: 'Garden Townhouse', address: '987 Green Lane', city: 'Bronx', rent: 2800, bedrooms: 3, bathrooms: 2, area: 1400, status: 'rented', ownerId: 'u7', ownerName: 'Frank Miller', description: 'Charming townhouse with private garden.', createdAt: '2024-04-05' },
]

export const mockAgreements: Agreement[] = [
  { id: 'a1', propertyId: 'p1', propertyTitle: 'Modern Downtown Apartment', ownerId: 'u2', ownerName: 'Alice Johnson', tenantId: 'u4', tenantName: 'Carol Davis', startDate: '2024-03-01', endDate: '2025-02-28', rentAmount: 2500, status: 'active', verifiedAt: '2024-02-28', createdAt: '2024-02-25' },
  { id: 'a2', propertyId: 'p3', propertyTitle: 'Cozy Studio Loft', ownerId: 'u3', ownerName: 'Bob Smith', tenantId: 'u5', tenantName: 'David Lee', startDate: '2024-04-01', endDate: '2025-03-31', rentAmount: 1800, status: 'active', verifiedAt: '2024-03-30', createdAt: '2024-03-28' },
  { id: 'a3', propertyId: 'p6', propertyTitle: 'Garden Townhouse', ownerId: 'u7', ownerName: 'Frank Miller', tenantId: 'u6', tenantName: 'Emma Wilson', startDate: '2024-05-01', endDate: '2025-04-30', rentAmount: 2800, status: 'active', verifiedAt: '2024-04-29', createdAt: '2024-04-27' },
  { id: 'a4', propertyId: 'p2', propertyTitle: 'Suburban Family Home', ownerId: 'u2', ownerName: 'Alice Johnson', tenantId: 'u4', tenantName: 'Carol Davis', startDate: '2024-06-01', endDate: '2025-05-31', rentAmount: 3200, status: 'pending', createdAt: '2024-05-20' },
]

export const mockReviews: Review[] = [
  { id: 'r1', propertyId: 'p1', propertyTitle: 'Modern Downtown Apartment', reviewerId: 'u4', reviewerName: 'Carol Davis', reviewerRole: 'tenant', targetId: 'u2', targetName: 'Alice Johnson', targetRole: 'owner', rating: 5, comment: 'Excellent landlord! Very responsive and the apartment is exactly as described.', createdAt: '2024-04-15' },
  { id: 'r2', propertyId: 'p1', propertyTitle: 'Modern Downtown Apartment', reviewerId: 'u2', reviewerName: 'Alice Johnson', reviewerRole: 'owner', targetId: 'u4', targetName: 'Carol Davis', targetRole: 'tenant', rating: 4, comment: 'Great tenant, always pays on time and keeps the place clean.', createdAt: '2024-04-16' },
  { id: 'r3', propertyId: 'p3', propertyTitle: 'Cozy Studio Loft', reviewerId: 'u5', reviewerName: 'David Lee', reviewerRole: 'tenant', targetId: 'u3', targetName: 'Bob Smith', targetRole: 'owner', rating: 3, comment: 'Decent place but some maintenance issues took a while to fix.', createdAt: '2024-05-10' },
  { id: 'r4', propertyId: 'p3', propertyTitle: 'Cozy Studio Loft', reviewerId: 'u3', reviewerName: 'Bob Smith', reviewerRole: 'owner', targetId: 'u5', targetName: 'David Lee', targetRole: 'tenant', rating: 5, comment: 'Wonderful tenant, very respectful of the property.', createdAt: '2024-05-11' },
  { id: 'r5', propertyId: 'p6', propertyTitle: 'Garden Townhouse', reviewerId: 'u6', reviewerName: 'Emma Wilson', reviewerRole: 'tenant', targetId: 'u7', targetName: 'Frank Miller', targetRole: 'owner', rating: 4, comment: 'Nice property, Frank is professional and easy to communicate with.', createdAt: '2024-06-01' },
]

export const mockComplaints: Complaint[] = [
  { id: 'c1', propertyId: 'p1', propertyTitle: 'Modern Downtown Apartment', complainantId: 'u4', complainantName: 'Carol Davis', complainantRole: 'tenant', subject: 'Heating system broken', description: 'The heating system has not been working for 3 days. It is very cold inside.', status: 'resolved', priority: 'high', createdAt: '2024-04-20', updatedAt: '2024-04-22' },
  { id: 'c2', propertyId: 'p3', propertyTitle: 'Cozy Studio Loft', complainantId: 'u5', complainantName: 'David Lee', complainantRole: 'tenant', subject: 'Water leakage in bathroom', description: 'There is a significant water leak under the bathroom sink that needs immediate attention.', status: 'in-progress', priority: 'high', createdAt: '2024-05-15', updatedAt: '2024-05-16' },
  { id: 'c3', propertyId: 'p6', propertyTitle: 'Garden Townhouse', complainantId: 'u6', complainantName: 'Emma Wilson', complainantRole: 'tenant', subject: 'Noisy neighbors', description: 'Neighbors in the adjacent unit are extremely noisy during late hours.', status: 'open', priority: 'medium', createdAt: '2024-06-05', updatedAt: '2024-06-05' },
  { id: 'c4', propertyId: 'p2', propertyTitle: 'Suburban Family Home', complainantId: 'u2', complainantName: 'Alice Johnson', complainantRole: 'owner', subject: 'Property damage report', description: 'Previous tenant left significant damage to the kitchen cabinets.', status: 'closed', priority: 'medium', createdAt: '2024-03-10', updatedAt: '2024-03-20' },
]

// Auth accounts for demo login
export const authAccounts: Array<{ email: string; password: string; userId: string }> = [
  { email: 'admin@housepro.com', password: 'admin123', userId: 'u1' },
  { email: 'alice@email.com', password: 'owner123', userId: 'u2' },
  { email: 'bob@email.com', password: 'owner123', userId: 'u3' },
  { email: 'carol@email.com', password: 'tenant123', userId: 'u4' },
  { email: 'david@email.com', password: 'tenant123', userId: 'u5' },
]

export interface AppContextType {
  currentUser: User | null
  setCurrentUser: (user: User | null) => void
  users: User[]
  setUsers: (users: User[]) => void
  properties: Property[]
  setProperties: (props: Property[]) => void
  agreements: Agreement[]
  setAgreements: (agrs: Agreement[]) => void
  reviews: Review[]
  setReviews: (revs: Review[]) => void
  complaints: Complaint[]
  setComplaints: (comps: Complaint[]) => void
}

export const AppContext = createContext<AppContextType | null>(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
