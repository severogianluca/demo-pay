import configPromise from '@payload-config'
import { getPayload } from 'payload'

type Props = {
  projectKey: string
  slug: string
}

export default async function GrapesRender({ projectKey, slug }: Props) {
  const payload = await getPayload({ config: configPromise })

  const res = await payload.find({
    collection: 'grapes-projects',
    where: { key: { equals: projectKey } },
    limit: 1,
    pagination: false,
  })

  const doc: any = res?.docs?.[0]
  const page = doc?.pages?.find((p: any) => p?.slug === slug)

  if (!page?.html) return null

  return (
    <>
      {page?.css ? <style dangerouslySetInnerHTML={{ __html: page.css }} /> : null}
      <div dangerouslySetInnerHTML={{ __html: page.html }} />
    </>
  )
}
