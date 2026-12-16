import { LoaderCircle } from 'lucide-react'

export function LoadingScreen({ label }: { label: string }) {
  return (
    <main className="loading-screen">
      <LoaderCircle size={25} className="spin" />
      <span>{label}</span>
    </main>
  )
}
