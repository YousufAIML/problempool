// Credits are managed centrally in AuthProvider (src/lib/auth.tsx)
// Use the useAuth() hook to access credits and refreshCredits:
//
//   import { useAuth } from '../lib/auth'
//   const { credits, refreshCredits } = useAuth()
//
// This file is intentionally kept as a pointer to avoid confusion.
export { useAuth as useCredits } from '../lib/auth'

