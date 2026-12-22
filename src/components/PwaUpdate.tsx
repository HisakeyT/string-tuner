import { useEffect, useRef } from 'react'
import { Alert, Button } from '@mui/material'
import { useRegisterSW } from 'virtual:pwa-register/react'

export function PwaUpdate({ onUpdate }: { onUpdate: () => void }) {
  const registrationRef = useRef<ServiceWorkerRegistration | undefined>(
    undefined,
  )
  useEffect(() => {
    const check = () => {
      if (!document.hidden)
        void registrationRef.current?.update().catch(() => {})
    }
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [])
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW: (_, registration) => {
      registrationRef.current = registration
      if (registration) registration.update().catch(() => {})
    },
  })
  return needRefresh ? (
    <Alert
      sx={{ mt: 2 }}
      severity="info"
      action={
        <Button
          onClick={() => {
            onUpdate()
            void updateServiceWorker(true)
          }}
        >
          更新
        </Button>
      }
    >
      新しいバージョンを利用できます。
    </Alert>
  ) : null
}
