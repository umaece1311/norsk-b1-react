import { useState, useCallback, useEffect, useRef } from 'react'

let _showToast = null

export function useToastController() {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  useEffect(() => {
    _showToast = (msg, duration = 3000) => {
      const id = ++idRef.current
      setToasts(t => [...t, { id, msg }])
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), duration)
    }
    return () => { _showToast = null }
  }, [])

  return toasts
}

export function showToast(msg, duration = 3000) {
  _showToast?.(msg, duration)
}

export function ToastContainer() {
  const toasts = useToastController()
  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[500] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id}
          className="bg-slate-800 text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-lg
                     animate-in fade-in slide-in-from-bottom-2 duration-200 whitespace-nowrap">
          {t.msg}
        </div>
      ))}
    </div>
  )
}
