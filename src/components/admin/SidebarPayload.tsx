'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BarChart3, BookOpen } from 'lucide-react'

const groups = [
  { label: 'Content', order: 1, defaultOpen: true },
  { label: 'Users', order: 2, defaultOpen: true },
  { label: 'Settings', order: 3, defaultOpen: true },
  { label: 'Tools', order: 5, defaultOpen: true },
  { label: 'Resources', order: 99, defaultOpen: false },
]

const links = [
  { label: 'Dashboard', href: '/admin', group: 'Content', icon: BarChart3 },
  { label: 'Editor', href: '/admin/editor', group: 'Content', icon: BookOpen },
  { label: 'Analytics', href: '/admin/analytics', group: 'Tools', icon: BarChart3 },
  { label: 'GrapeJS', href: '/admin/grapes', group: 'Tools', icon: BookOpen },
  { label: 'Andromeda Home', href: '/theme-andromeda', group: 'Content', icon: BookOpen },
  { label: 'Edit Andromeda Home (Grapes)', href: '/admin/grapes?key=andromeda&page=home-extra', group: 'Tools', icon: BookOpen },


  {
    label: 'Documentation',
    href: 'https://docs.example.com',
    group: 'Resources',
    external: true,
    icon: BookOpen,
  },
]

export default function SidebarPayload() {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const state: Record<string, boolean> = {}
    groups.forEach((g) => {
      state[g.label] = g.defaultOpen ?? true
    })
    setOpenGroups(state)
  }, [])

  const toggle = (label: string) => {
    setOpenGroups((p) => ({ ...p, [label]: !p[label] }))
  }

  return (
    <div style={{ width: '100%', background: 'black', color: 'white', height: '100vh', }}>
      {groups
        .sort((a, b) => a.order - b.order)
        .map((group) => (
          <div key={group.label} style={{ marginBottom: '1rem' }}>
            <div
              onClick={() => toggle(group.label)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                cursor: 'pointer',
                fontWeight: 600,
                marginBottom: '0.5rem',
              }}
            >
              {group.label}
              <span>{openGroups[group.label] ? '▾' : '▸'}</span>
            </div>

            {openGroups[group.label] &&
              links
                .filter((l) => l.group === group.label)
                .map((link) => {
                  const Icon = link.icon
                  const content = (
                    <>
                      {Icon && <Icon size={16} />}
                      <span>{link.label}</span>
                    </>
                  )

                  return link.external ? (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      style={{
                        display: 'flex',
                        gap: 8,
                        padding: '0.25rem 0',
                        color: '#333',
                        textDecoration: 'none',
                      }}
                    >
                      {content}
                    </a>
                  ) : (
                    <Link
                      key={link.label}
                      href={link.href}
                      style={{
                        display: 'flex',
                        gap: 8,
                        padding: '0.25rem 0',
                        color: '#333',
                        textDecoration: 'none',
                      }}
                    >
                      {content}
                    </Link>
                  )
                })}
          </div>
        ))}
    </div>
  )
}
