import { ImageResponse } from '@vercel/og'

export const config = {
  runtime: 'experimental-edge',
}

export default function handler(req) {
  const { searchParams } = new URL(req.url)
  const title = searchParams.get('title') || 'pradhan.is'
  const category = searchParams.get('category') || ''

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#f6f9ff',
          padding: '72px 80px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              fontSize: '22px',
              fontWeight: '700',
              color: '#012970',
              letterSpacing: '-0.5px',
            }}
          >
            pradhan.is
          </span>
          {category ? (
            <span
              style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4154f1',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
              }}
            >
              {category}
            </span>
          ) : null}
        </div>

        {/* Title */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div
            style={{
              fontSize: title.length > 60 ? '42px' : '54px',
              fontWeight: '700',
              color: '#012970',
              lineHeight: '1.15',
              maxWidth: '900px',
            }}
          >
            {title}
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #d0d9f0',
            paddingTop: '28px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span
              style={{
                fontSize: '18px',
                fontWeight: '600',
                color: '#012970',
              }}
            >
              Santosh Pradhan
            </span>
            <span
              style={{
                fontSize: '14px',
                color: '#666',
              }}
            >
              MarTech Solutions Architect · Munich, Germany
            </span>
          </div>
          <div
            style={{
              width: '48px',
              height: '4px',
              backgroundColor: '#4154f1',
              borderRadius: '2px',
            }}
          />
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  )
}
