import { createOgImageResponse } from '@/lib/og-card'

export const alt = 'ORYN UI — Modern React & Tailwind CSS Component Library'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return createOgImageResponse()
}

