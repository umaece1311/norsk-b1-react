import { useAuthStore } from '../store/useAuthStore'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  )
}

export default function AuthGate() {
  const { gate, user, signIn, signOut, submitAccessRequest } = useAuthStore()

  if (gate === 'off') return null

  return (
    <div className="fixed inset-0 bg-[#1a2235] flex items-center justify-center z-[600] p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm text-center">
        <div className="text-5xl mb-3">🇳🇴</div>
        <h1 className="font-['Fraunces'] text-2xl font-bold text-slate-800 mb-2">Norsk B1 Tracker</h1>

        {gate === 'loading' && (
          <>
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto my-4" />
            <p className="text-slate-500 text-sm">Loading…</p>
          </>
        )}

        {gate === 'signin' && (
          <>
            <p className="text-slate-500 text-sm mb-6">Personal study space — sign in to continue.</p>
            <button onClick={signIn}
              className="flex items-center justify-center gap-3 w-full border border-gray-200 rounded-xl
                         px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              <GoogleIcon /> Sign in with Google
            </button>
          </>
        )}

        {gate === 'checking' && (
          <>
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto my-4" />
            <p className="text-slate-500 text-sm">Checking access…</p>
          </>
        )}

        {gate === 'request' && user && (
          <>
            <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-3 mb-5 text-left">
              {user.photoURL && <img src={user.photoURL} className="w-9 h-9 rounded-full" alt="" />}
              <div>
                <div className="text-sm font-semibold text-slate-800">{user.displayName}</div>
                <div className="text-xs text-slate-500">{user.email}</div>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-4">Request access to start studying.</p>
            <button onClick={submitAccessRequest}
              className="btn btn-primary w-full mb-2">
              ✉️ Request Access
            </button>
            <button onClick={signOut} className="text-xs text-slate-400 hover:text-slate-600 mt-1">Sign out</button>
          </>
        )}

        {gate === 'pending' && user && (
          <>
            <div className="text-3xl my-4">⏳</div>
            <p className="text-slate-600 text-sm mb-4">Your request is pending review. You'll get access soon!</p>
            <button onClick={signOut} className="btn btn-gray w-full">Sign out</button>
          </>
        )}

        {gate === 'denied' && (
          <>
            <div className="text-3xl my-4">❌</div>
            <p className="text-slate-600 text-sm mb-4">Access was not approved.</p>
            <button onClick={signOut} className="btn btn-gray w-full">Sign out</button>
          </>
        )}
      </div>
    </div>
  )
}
