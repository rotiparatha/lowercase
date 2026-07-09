// Thin re-export so components can `import { useAuth } from '../hooks/useAuth'`.
// The actual implementation lives in the AuthContext.
import { useAuthContext } from '../context/AuthContext'

export function useAuth() {
  return useAuthContext()
}

export default useAuth
