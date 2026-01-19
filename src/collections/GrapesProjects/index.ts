import type { CollectionConfig } from 'payload'

export const GrapesProjects: CollectionConfig = {
  slug: 'grapes-projects',
  admin: {
    useAsTitle: 'key',
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
    },

    // JSON completo del progetto Grapes (utile per ricaricare l'editor)
    {
      name: 'data',
      type: 'json',
    },

    // “Pagine pubblicate” già esportate in HTML/CSS (utili per il frontend Andromeda)
    {
      name: 'pages',
      type: 'array',
      fields: [
        { name: 'slug', type: 'text', required: true },
        { name: 'title', type: 'text' },
        { name: 'html', type: 'textarea' },
        { name: 'css', type: 'textarea' },
      ],
    },
  ],
}
