import type { Metadata } from 'next'

import React, { cache } from 'react'
import { draftMode } from 'next/headers'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import PageClient from './page.client'

import { homeStatic } from '@/endpoints/seed/home-static'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'

type Args = {
  params: Promise<{
    slug?: string
  }>
}

type GrapesPage = {
  slug: string
  name?: string
  title?: string
  html?: string
  css?: string
}

type GrapesProject = {
  id?: string
  key: string
  pages?: GrapesPage[]
  projectData?: any
}

function stripBody(html: string) {
  if (!html) return ''
  return html.replace(/^\s*<body[^>]*>/i, '').replace(/<\/body>\s*$/i, '')
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })

  // 1) Slug dalle Pages classiche di Payload
  const pagesRes = await payload.find({
    collection: 'pages',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: { slug: true },
  })

  const payloadSlugs =
    pagesRes.docs
      ?.filter((doc) => doc.slug && doc.slug !== 'home')
      .map(({ slug }) => ({ slug })) ?? []

  // 2) Slug dal progetto Grapes (andromeda)
  const grapesProject = await queryGrapesProjectByKey({ key: 'andromeda' })
  const grapesSlugs =
    grapesProject?.pages
      ?.filter((p) => p?.slug && p.slug !== 'home')
      .map((p) => ({ slug: p.slug })) ?? []

  // 3) Merge unico
  const merged = new Map<string, { slug: string }>()
  for (const p of [...payloadSlugs, ...grapesSlugs]) merged.set(p.slug, p)

  return Array.from(merged.values())
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = 'home' } = await paramsPromise

  const decodedSlug = decodeURIComponent(slug)
  const url = '/' + decodedSlug

  // ✅ PRIORITÀ 1: se esiste una pagina Grapes per questo slug, renderizzo quella
  const grapesProject = await queryGrapesProjectByKey({ key: 'andromeda' })
  const grapesPage = grapesProject?.pages?.find((p) => p.slug === decodedSlug)

  if (grapesPage) {
    const html = stripBody(grapesPage.html || '')
    const css = grapesPage.css || ''

    return (
      <article className="pt-16 pb-24">
        <PageClient />

        {/* Redirects validi anche qui */}
        <PayloadRedirects disableNotFound url={url} />

        {draft && <LivePreviewListener />}

        {css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null}
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    )
  }

  // ✅ PRIORITÀ 2: sistema classico Pages Payload
  let page: RequiredDataFromCollectionSlug<'pages'> | null = await queryPageBySlug({
    slug: decodedSlug,
  })

  // Seed fallback (come avevi)
  if (!page && decodedSlug === 'home') {
    page = homeStatic
  }

  // Se non c'è niente: redirects/not found
  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page

  return (
    <article className="pt-16 pb-24">
      <PageClient />
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = 'home' } = await paramsPromise
  const decodedSlug = decodeURIComponent(slug)

  // 1) Meta da Grapes (se presente)
  const grapesProject = await queryGrapesProjectByKey({ key: 'andromeda' })
  const grapesPage = grapesProject?.pages?.find((p) => p.slug === decodedSlug)

  if (grapesPage) {
    const title =
      grapesPage.title ||
      grapesPage.name ||
      (decodedSlug === 'home' ? 'Home' : decodedSlug)

    return {
      title,
      description: undefined,
    }
  }

  // 2) Meta da Pages Payload (come prima)
  const page = await queryPageBySlug({ slug: decodedSlug })
  return generateMeta({ doc: page })
}

const queryPageBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})

const queryGrapesProjectByKey = cache(async ({ key }: { key: string }): Promise<GrapesProject | null> => {
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'grapes-projects',
    limit: 1,
    pagination: false,
    depth: 0,
    where: {
      key: {
        equals: key,
      },
    },
  })

  return (result.docs?.[0] as any) || null
})
