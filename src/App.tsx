import React, { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './lib/auth'
import { setSeo, DEFAULT_TITLE, DEFAULT_DESCRIPTION } from './lib/seo'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { beforeVercelSend, shouldLoadVercelAnalytics } from './lib/analytics'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Problems from './pages/Problems'
import ProblemDetail from './pages/ProblemDetail'
import Submit from './pages/Submit'
import Profile from './pages/Profile'
import Admin from './pages/Admin'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsOfService from './pages/TermsOfService'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="spinner" /></div>
  if (!user) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`)
    return <Navigate to={`/auth?redirect=${redirect}`} replace />
  }
  return <>{children}</>
}

function RouteSeo() {
  const location = useLocation()

  useEffect(() => {
    const path = location.pathname
    // Problem detail pages set their own SEO once the problem loads.
    if (path.startsWith('/problems/')) return

    if (path === '/problems') {
      setSeo({
        title: 'Problem Library — 146 Real-World Project Ideas | ProblemPool',
        description: 'Browse 146 curated problem statements across 9 global domains — AgriTech, FinTech, EdTech, HealthTech, GovTech, CleanTech, Logistics, RetailTech and SocialImpact — with AI build plans for portfolio projects, hackathons and startups.',
        path: '/problems',
      })
    } else if (path === '/submit') {
      setSeo({
        title: 'Submit a Problem — ProblemPool',
        description: 'Found a real problem worth solving? Submit it to ProblemPool to get an AI validation score and share it with builders worldwide.',
        path: '/submit',
      })
    } else if (path === '/privacy') {
      setSeo({
        title: 'Privacy Policy — ProblemPool',
        description: 'Learn how ProblemPool collects, uses, and protects your data, including AI processing, cookies, and third-party services.',
        path: '/privacy',
      })
    } else if (path === '/terms') {
      setSeo({
        title: 'Terms of Service — ProblemPool',
        description: 'Read the terms and conditions for using ProblemPool, including acceptable use, user submissions, and AI-generated content.',
        path: '/terms',
      })
    } else if (path === '/auth' || path === '/profile' || path === '/admin') {
      setSeo({ title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, path: '/', noindex: true })
    } else {
      setSeo({ title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, path: '/' })
    }
  }, [location.pathname])

  return null
}

export default function App() {
  const analyticsEnabled = shouldLoadVercelAnalytics()

  return (
    <>
      {analyticsEnabled && (
        <>
          <Analytics mode="production" beforeSend={beforeVercelSend} />
          <SpeedInsights beforeSend={beforeVercelSend} />
        </>
      )}
      <RouteSeo />
      <Navbar />
      <main style={{ minHeight: 'calc(100dvh - 64px)' }}>
        <Routes>
          <Route path="/"            element={<Landing />} />
          <Route path="/auth"        element={<Auth />} />
          <Route path="/problems"    element={<Problems />} />
          <Route path="/problems/:id" element={<ProblemDetail />} />
          <Route path="/submit"      element={<ProtectedRoute><Submit /></ProtectedRoute>} />
          <Route path="/profile"     element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/admin"       element={<ProtectedRoute><Admin /></ProtectedRoute>} />
          <Route path="/privacy"     element={<PrivacyPolicy />} />
          <Route path="/terms"       element={<TermsOfService />} />
          <Route path="*"            element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}