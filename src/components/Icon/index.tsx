import './index.css'

export type IconName =
  | 'home'
  | 'clothes'
  | 'outfit'
  | 'wash'
  | 'user'
  | 'plus'
  | 'money'
  | 'warning'
  | 'check'
  | 'empty'
  | 'settings'
  | 'storage'
  | 'weather'
  | 'hand'
  | 'square'
  | 'bell'
  | 'chart'
  | 'refresh'
  | 'export'
  | 'import'
  | 'machine'
  | 'dry'
  | 'arrowRight'
  | 'search'
  | 'calendar'
  | 'folder'
  | 'file'
  | 'package'
  | 'close'
  | 'shirt'
  | 'pants'
  | 'dress'
  | 'coat'
  | 'underwear'
  | 'bag'
  | 'shoes'
  | 'tshirt'

interface IconProps {
  name: IconName
  size?: number
  className?: string
}

export default function Icon({ name, size = 20, className = '' }: IconProps) {
  return (
    <span className={`icon ${className}`} style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {name === 'home' && (
          <>
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </>
        )}
        {name === 'clothes' && (
          <>
            <path d="M20 7h-3a2 2 0 0 1-2-2V2H9a2 2 0 0 0-2 2v3a2 2 0 0 1-2 2H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z" />
            <path d="M12 22v-8" />
          </>
        )}
        {name === 'outfit' && (
          <>
            <path d="M6 2h12a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" />
            <path d="M8 10h8" />
            <rect x="6" y="14" width="12" height="8" rx="1" />
          </>
        )}
        {name === 'wash' && (
          <>
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            <path d="M12 14v-4" />
          </>
        )}
        {name === 'user' && (
          <>
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </>
        )}
        {name === 'plus' && (
          <>
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </>
        )}
        {name === 'money' && (
          <>
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <circle cx="12" cy="14" r="2" />
          </>
        )}
        {name === 'warning' && (
          <>
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </>
        )}
        {name === 'check' && (
          <>
            <polyline points="20 6 9 17 4 12" />
          </>
        )}
        {name === 'empty' && (
          <>
            <path d="M20 7h-3a2 2 0 0 1-2-2V2H9a2 2 0 0 0-2 2v3a2 2 0 0 1-2 2H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z" />
          </>
        )}
        {name === 'settings' && (
          <>
            <circle cx="12" cy="12" r="3" />
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </>
        )}
        {name === 'storage' && (
          <>
            <rect x="2" y="4" width="20" height="8" rx="2" ry="2" />
            <rect x="2" y="12" width="20" height="8" rx="2" ry="2" />
            <line x1="6" y1="8" x2="6.01" y2="8" />
            <line x1="6" y1="16" x2="6.01" y2="16" />
          </>
        )}
        {name === 'weather' && (
          <>
            <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
          </>
        )}
        {name === 'hand' && (
          <>
            <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
            <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2" />
            <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
            <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
          </>
        )}
        {name === 'square' && (
          <>
            <rect x="4" y="4" width="16" height="16" rx="2" ry="2" />
          </>
        )}
        {name === 'bell' && (
          <>
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </>
        )}
        {name === 'chart' && (
          <>
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </>
        )}
        {name === 'refresh' && (
          <>
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </>
        )}
        {name === 'export' && (
          <>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </>
        )}
        {name === 'import' && (
          <>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 13 7 8" />
            <line x1="12" y1="3" x2="12" y2="13" />
          </>
        )}
        {name === 'machine' && (
          <>
            <rect x="5" y="2" width="14" height="20" rx="2" />
            <circle cx="12" cy="12" r="5" />
            <path d="M12 12v.01" />
          </>
        )}
        {name === 'dry' && (
          <>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </>
        )}
        {name === 'arrowRight' && (
          <>
            <polyline points="9 18 15 12 9 6" />
          </>
        )}
        {name === 'search' && (
          <>
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </>
        )}
        {name === 'calendar' && (
          <>
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </>
        )}
        {name === 'folder' && (
          <>
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </>
        )}
        {name === 'file' && (
          <>
            <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
            <polyline points="13 2 13 9 20 9" />
          </>
        )}
        {name === 'package' && (
          <>
            <path d="M16.5 9.4l-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </>
        )}
        {name === 'close' && (
          <>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </>
        )}
        {name === 'shirt' && (
          <>
            <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
          </>
        )}
        {name === 'pants' && (
          <>
            <path d="M6 2h12l1 8-3 12h-3l-2-10h-1l-2 10H5L2 10z" />
            <line x1="6" y1="2" x2="18" y2="2" />
          </>
        )}
        {name === 'dress' && (
          <>
            <path d="M9 2h6l1 4-2 2 4 14H6L10 8 8 6z" />
          </>
        )}
        {name === 'coat' && (
          <>
            <path d="M16 2l-4 3-4-3-5 3 1 6h2v10h12V11h2l1-6z" />
            <line x1="12" y1="5" x2="12" y2="21" />
          </>
        )}
        {name === 'underwear' && (
          <>
            <path d="M3 6h18l-1 4c-1 2-3 3-5 3-1 0-2-1-2-2v-1c0-1-2-1-2 0v1c0 1-1 2-2 2-2 0-4-1-5-3z" />
          </>
        )}
        {name === 'bag' && (
          <>
            <path d="M6 7h12l-1 14H7z" />
            <path d="M9 7V4a3 3 0 0 1 6 0v3" />
          </>
        )}
        {name === 'shoes' && (
          <>
            <path d="M2 17c0-2 1-3 3-3l3-1 2-3 4 1 2 4 4 1c2 0 2 2 2 3v2H2z" />
            <line x1="8" y1="13" x2="9" y2="14" />
            <line x1="11" y1="11" x2="12" y2="12" />
          </>
        )}
        {name === 'tshirt' && (
          <>
            <path d="M16 3l-4 2-4-2-5 4 2 4h2v10h10V11h2l2-4z" />
          </>
        )}
      </svg>
    </span>
  )
}
