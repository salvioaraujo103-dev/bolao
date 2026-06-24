import { BolaoApp } from '@/components/bolao-app'
import { StoreProvider } from '@/lib/store'
import { Toaster } from '@/components/ui/sonner'

export default function Page() {
  return (
    <StoreProvider>
      <BolaoApp />
      <Toaster position="top-center" richColors />
    </StoreProvider>
  )
}
