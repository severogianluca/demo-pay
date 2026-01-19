'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import StudioEditor from '@grapesjs/studio-sdk/react'
import '@grapesjs/studio-sdk/style'
import HamburgerSidebar from '@/components/admin/HamburgerSidebar'
import { useSearchParams } from 'next/navigation'

const TOPBAR_H = 56

type SavedPage = {
  slug: string
  title?: string
  html?: string
  css?: string
}

type SavedProject = {
  id?: string
  key: string
  pages?: SavedPage[]
  projectData?: any
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function stripBodyHtml(raw: string) {
  if (!raw) return ''
  return raw
    .replace(/<\/?html[^>]*>/gi, '')
    .replace(/<\/?head[^>]*>/gi, '')
    .replace(/<\/?body[^>]*>/gi, '')
    .trim()
}

export default function App() {
  const params = useSearchParams()
  const projectKey = params.get('key') || 'andromeda'

  const studioRef = useRef<any>(null)

  const [loading, setLoading] = useState(true)
  const [docId, setDocId] = useState<string | null>(null)
  const [initialPages, setInitialPages] = useState<any[]>([])
  const [initialProjectData, setInitialProjectData] = useState<any>(null)

  const [saving, setSaving] = useState(false)
  const [lastMsg, setLastMsg] = useState<string>('')

  // 1) Carico progetto esistente da Payload (se c’è)
  useEffect(() => {
    let mounted = true

    const run = async () => {
      try {
        setLoading(true)
        const res = await fetch(
          `/api/grapes-projects?where[key][equals]=${encodeURIComponent(projectKey)}&limit=1`,
          { credentials: 'include' },
        )

        if (!res.ok) throw new Error(await res.text())
        const json: any = await res.json()
        const existing: SavedProject | undefined = json?.docs?.[0]

        if (!mounted) return

        if (existing?.id) setDocId(String(existing.id))

        const pages = (existing?.pages || [])
          .filter((p) => p?.slug)
          .map((p) => ({
            id: p.slug, // ID in Grapes
            name: p.title || p.slug,
            component: stripBodyHtml(p.html || ''),
          }))

        // fallback se non esiste ancora nulla
        const fallback = [
          {
            id: 'home',
            name: 'Home',
            component:
              `<section class="section"><div class="container-xl"><h1>Contenuto Home (Grapes)</h1><p>Questo contenuto viene inserito nella Home di Andromeda.</p></div></section>`,
          },
          { id: 'about', name: 'About', component: '<h1>About</h1>' },
          { id: 'contact', name: 'Contact', component: '<h1>Contact</h1>' },
        ]

        setInitialPages(pages.length ? pages : fallback)
        setInitialProjectData(existing?.projectData || null)
      } catch (e: any) {
        console.error(e)
        // anche se fallisce la fetch, faccio partire comunque l’editor
        setInitialPages([
          {
            id: 'home',
            name: 'Home',
            component:
              `<section class="section"><div class="container-xl"><h1>Contenuto Home (Grapes)</h1></div></section>`,
          },
          { id: 'about', name: 'About', component: '<h1>About</h1>' },
          { id: 'contact', name: 'Contact', component: '<h1>Contact</h1>' },
        ])
        setInitialProjectData(null)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    run()
    return () => {
      mounted = false
    }
  }, [projectKey])

  // 2) Recupero vero editor GrapesJS dallo Studio SDK
  const getGjsEditor = useCallback(() => {
    const studio = studioRef.current
    if (!studio) return null

    if (typeof studio.getHtml === 'function' && typeof studio.getCss === 'function') return studio
    if (studio.editor && typeof studio.editor.getHtml === 'function') return studio.editor
    if (typeof studio.getEditor === 'function') {
      const ed = studio.getEditor()
      if (ed && typeof ed.getHtml === 'function') return ed
    }

    return null
  }, [])

  // 3) Esporto tutte le pagine con slug STABILE
  const exportPages = useCallback(() => {
    const editor = getGjsEditor()
    if (!editor) return { pages: [], projectData: null }

    const projectData =
      (typeof editor.getProjectData === 'function' && editor.getProjectData()) || null

    const pagesApi = editor.Pages
    const allPages = pagesApi?.getAll?.() || []

    // fallback: salva la pagina corrente
    if (!allPages.length) {
      return {
        projectData,
        pages: [
          {
            slug: 'home',
            title: 'Home',
            html: stripBodyHtml(editor.getHtml?.() || ''),
            css: editor.getCss?.() || '',
          },
        ],
      }
    }

    const out = allPages.map((p: any) => {
      const title = p.getName?.() || p.get?.('name') || 'Page'

      // slug umano (Home -> home). Home forzato a "home".
      const lower = String(title).toLowerCase().trim()
      const slug = lower === 'home' ? 'home' : slugify(title) || 'page'

      const mainComp = p.getMainComponent?.()
      const rawHtml = mainComp ? editor.getHtml?.({ component: mainComp }) : editor.getHtml?.()
      const rawCss = mainComp ? editor.getCss?.({ component: mainComp }) : editor.getCss?.()

      return {
        slug,
        title,
        html: stripBodyHtml(rawHtml || ''),
        css: rawCss || '',
      }
    })

    return { projectData, pages: out }
  }, [getGjsEditor])

  // 4) Upsert su Payload
  const upsertToPayload = useCallback(async () => {
    const { pages, projectData } = exportPages()
    if (!pages.length) throw new Error('Nessuna pagina da salvare.')

    const body = JSON.stringify({ key: projectKey, pages, projectData })

    // se ho già docId: PATCH diretto
    if (docId) {
      const updRes = await fetch(`/api/grapes-projects/${docId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body,
        credentials: 'include',
      })
      if (!updRes.ok) throw new Error(`Update failed: ${await updRes.text()}`)
      return 'Aggiornato ✅'
    }

    // altrimenti provo find+create
    const findRes = await fetch(
      `/api/grapes-projects?where[key][equals]=${encodeURIComponent(projectKey)}&limit=1`,
      { credentials: 'include' },
    )
    if (!findRes.ok) throw new Error(`Find failed: ${await findRes.text()}`)
    const findJson: any = await findRes.json()
    const existing = findJson?.docs?.[0]

    if (existing?.id) {
      setDocId(String(existing.id))
      const updRes = await fetch(`/api/grapes-projects/${existing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body,
        credentials: 'include',
      })
      if (!updRes.ok) throw new Error(`Update failed: ${await updRes.text()}`)
      return 'Aggiornato ✅'
    }

    const createRes = await fetch(`/api/grapes-projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      credentials: 'include',
    })
    if (!createRes.ok) throw new Error(`Create failed: ${await createRes.text()}`)

    const created = await createRes.json()
    if (created?.doc?.id) setDocId(String(created.doc.id))

    return 'Creato ✅'
  }, [docId, exportPages, projectKey])

  const onSave = useCallback(async () => {
    try {
      setSaving(true)
      setLastMsg('')
      const msg = await upsertToPayload()
      setLastMsg(`${msg} (key=${projectKey})`)
    } catch (e: any) {
      console.error(e)
      setLastMsg(e?.message || 'Errore durante il salvataggio')
    } finally {
      setSaving(false)
    }
  }, [projectKey, upsertToPayload])

  const options = useMemo(() => {
    return {
      license: '',
      local: true,

      // ✅ qui applichi lo stile Andromeda dentro il canvas di Grapes
      canvas: {
        styles: [
          '/theme-andromeda/andromeda.css',
          '/theme-andromeda/swiper.css',
        ],
      },

      // opzionale: evita storage interno di grapes (salviamo noi su Payload)
      storageManager: { type: null },

      project: {
        type: 'web',
        default: {
          pages: initialPages,
        },
      },
    } as any
  }, [initialPages])

  if (loading) {
    return (
      <div style={{ padding: 20, color: '#fff', background: '#0b0b0c', minHeight: '100vh' }}>
        Caricamento Grapes…
      </div>
    )
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Topbar */}
      <div
        style={{
          height: TOPBAR_H,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 12px',
          background: '#0b0b0c',
          color: '#fff',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          flex: '0 0 auto',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <HamburgerSidebar mode="inline" />
          <div style={{ fontWeight: 700 }}>Grapes Editor</div>
          <div style={{ opacity: 0.7, fontSize: 13 }}>Project: {projectKey}</div>
          {lastMsg ? (
            <div style={{ marginLeft: 10, fontSize: 12, opacity: 0.8 }}>{lastMsg}</div>
          ) : null}
        </div>

        <button
          onClick={onSave}
          disabled={saving}
          style={{
            background: '#7c3aed',
            color: 'white',
            border: 0,
            padding: '10px 14px',
            borderRadius: 10,
            cursor: saving ? 'not-allowed' : 'pointer',
            fontWeight: 700,
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>

      {/* Editor */}
      <div style={{ flex: '1 1 auto', minHeight: 0 }}>
        <StudioEditor
          options={options}
          onEditor={(instance: any) => {
            studioRef.current = instance

            // Se esiste projectData salvato, prova a ricaricarlo (se supportato)
            try {
              const ed =
                (instance?.editor && instance.editor) ||
                (typeof instance?.getEditor === 'function' ? instance.getEditor() : null) ||
                instance

              if (initialProjectData && typeof ed?.loadProjectData === 'function') {
                ed.loadProjectData(initialProjectData)
              }
            } catch (e) {
              console.warn('loadProjectData non disponibile o fallita', e)
            }
          }}
        />
      </div>
    </div>
  )
}
