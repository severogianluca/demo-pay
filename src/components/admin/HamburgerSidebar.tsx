'use client'

import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import SidebarPayload from './SidebarPayload'

export default function HamburgerSidebar({ mode = 'inline' }: { mode?: 'inline' | 'fixed' }) {
  const [open, setOpen] = useState(false)

  const Z_OVERLAY = 999990
  const Z_SIDEBAR = 999999
  const Z_BUTTON = 1000000

  return (
    <>
      {/* Bottone hamburger */}
<button
  onClick={() => setOpen(true)}
  aria-label="Apri menu"
  style={{
    padding: '0.5rem',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: '#374151', 
    opacity: 1,       // ✅ niente trasparenza
  }}
>
  <Menu size={28} />
</button>


      {/* Overlay */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            zIndex: Z_OVERLAY,
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: 280,
          background: '#f9f9f9',
          borderRight: '1px solid #ddd',
          transform: open ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s ease',
          zIndex: Z_SIDEBAR,
          paddingTop: '1rem',
        }}
      >
        <div style={{ padding: '0 1rem 1rem', textAlign: 'right' }}>
          <button
            onClick={() => setOpen(false)}
            aria-label="Chiudi menu"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
          >
            <X size={24} />
          </button>
        </div>

        <SidebarPayload />
      </aside>
    </>
  )
}
