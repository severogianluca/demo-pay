import Cta from '@layouts/components/Cta'
import GSAPWrapper from '@layouts/components/GSAPWrapper'
import Features from '@layouts/partials/Features'
import HomeBanner from '@layouts/partials/HomeBanner'
import SeoMeta from '@layouts/partials/SeoMeta'
import ShortIntro from '@layouts/partials/ShortIntro'
import SpecialFeatures from '@layouts/partials/SpecialFeatures'
import Testimonial from '@layouts/partials/Testimonial'
import { getListPage } from '@lib/contentParser'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

type GrapesPage = {
  slug?: string
  title?: string
  html?: string
  css?: string
}

function stripScripts(html: string) {
  return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
}

function stripBodyHtml(raw: string) {
  return raw
    .replace(/<\/?html[^>]*>/gi, '')
    .replace(/<\/?head[^>]*>/gi, '')
    .replace(/<\/?body[^>]*>/gi, '')
    .trim()
}

const getGrapesFragment = cache(async (key: string, slug: string) => {
  try {
    const payload = await getPayload({ config: configPromise })

    const res = await payload.find({
      collection: 'grapes-projects',
      limit: 1,
      pagination: false,
      depth: 0,
      where: { key: { equals: key } },
    })

    const doc: any = res?.docs?.[0]
    const pages: GrapesPage[] = doc?.pages || []
    const page = pages.find((p) => p.slug === slug)

    if (!page?.html?.trim()) return null

    const safeHtml = stripScripts(stripBodyHtml(page.html))
    return { html: safeHtml, css: page.css || '' }
  } catch {
    return null
  }
})

const Home = async () => {
  const homepage = await getListPage('content/_index.md')
  const { frontmatter } = homepage
  const { banner, brands, features, intro, speciality, testimonial } = frontmatter

  // ✅ Qui leggi quello che fai su Grapes nella pagina "Home" (slug home)
  const grapesHome = await getGrapesFragment('andromeda', 'home')

  return (
    <GSAPWrapper>
      <SeoMeta
        title={(frontmatter as any)?.title ?? 'Home'}
        meta_title={(frontmatter as any)?.meta_title ?? 'Home'}
        description={(frontmatter as any)?.description ?? ''}
        image={(frontmatter as any)?.image ?? ''}
        canonical={(frontmatter as any)?.canonical ?? ''}
        noindex={(frontmatter as any)?.noindex ?? false}
      />

      {/* ✅ Layout originale */}
      <HomeBanner banner={banner} brands={brands} />

      {/* ✅ Aggiunta Grapes (NON cancella nulla) */}
      {grapesHome?.html?.trim() ? (
        <section className="section">
          <div className="container-xl">
            {grapesHome?.css?.trim() ? (
              <style dangerouslySetInnerHTML={{ __html: grapesHome.css }} />
            ) : null}

            <div dangerouslySetInnerHTML={{ __html: grapesHome.html }} />
          </div>
        </section>
      ) : null}

      {/* ✅ Resto invariato */}
      <Features features={features} />
      <ShortIntro intro={intro} />
      <SpecialFeatures speciality={speciality} />
      <Testimonial testimonial={testimonial} />
      <Cta />
    </GSAPWrapper>
  )
}

export default Home
