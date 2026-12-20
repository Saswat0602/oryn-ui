import { ImageResponse } from 'next/og'
import { siteConfig } from '@/lib/site-config'

interface OgCardOptions {
  badge?: string
  title?: string
  subtitle?: string
}

export function createOgImageResponse({
  badge = `${siteConfig.version}  •  ${siteConfig.totalComponents} Components`,
  title = 'Modern React & Tailwind UI Library',
  subtitle = 'Precision-engineered, accessible components, headless hooks, and AI primitives built with TypeScript and Tailwind CSS.',
}: OgCardOptions = {}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#09090b',
          backgroundImage:
            'linear-gradient(135deg, #09090b 0%, #0c1220 50%, #09090b 100%)',
          padding: '60px 72px',
          color: '#fafafa',
          fontFamily: 'Geist, sans-serif',
        }}
      >
        {/* Top Row: Brand Logo & Version Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <svg width="48" height="48" viewBox="0 0 32 32" fill="none">
              <rect
                x="0.5"
                y="0.5"
                width="31"
                height="31"
                rx="8"
                fill="#111115"
                stroke="#3f3f46"
                strokeWidth="1"
              />
              <path
                d="M8.63 21.16 A9 9 0 0 1 19.80 7.84"
                stroke="#ffffff"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path
                d="M23.37 10.84 A9 9 0 0 1 12.20 24.16"
                stroke="#3b82f6"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path d="M16 12.6 L19.4 16 L16 19.4 L12.6 16 Z" fill="#93c5fd" />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span
                style={{
                  fontSize: '26px',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: '#fafafa',
                }}
              >
                ORYN UI
              </span>
              <span style={{ fontSize: '14px', color: '#a1a1aa' }}>
                oryn-ui.vercel.app
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 18px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(24, 24, 27, 0.9)',
              border: '1px solid #27272a',
              fontSize: '16px',
              color: '#d4d4d8',
            }}
          >
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '9999px',
                backgroundColor: '#10b981',
              }}
            />
            <span>{badge}</span>
          </div>
        </div>

        {/* Center Hero Typography */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '960px',
          }}
        >
          <div
            style={{
              fontSize: '60px',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              lineHeight: 1.1,
              color: '#fafafa',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: '24px',
              lineHeight: 1.45,
              color: '#a1a1aa',
              maxWidth: '880px',
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Bottom Feature Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #27272a',
            paddingTop: '24px',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {['TypeScript Native', 'WAI-ARIA Accessible', 'React 18 & 19', 'Zero Runtime Bloat'].map(
              (label) => (
                <div
                  key={label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '6px 14px',
                    borderRadius: '8px',
                    backgroundColor: '#18181b',
                    border: '1px solid #27272a',
                    fontSize: '15px',
                    color: '#e4e4e7',
                  }}
                >
                  {label}
                </div>
              )
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              fontSize: '16px',
              color: '#60a5fa',
            }}
          >
            npm install oryn-ui
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  )
}
