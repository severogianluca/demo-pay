import { sqliteAdapter } from '@payloadcms/db-sqlite'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'
import { payloadSidebar } from 'payload-sidebar-plugin'
import { BarChart3, BookOpen, Github } from 'lucide-react'
import { GrapesProjects } from './collections/GrapesProjects'


const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeDashboard: ['@/components/BeforeDashboard'],
      views: {

      },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || '',
    },
  }),
  collections: [Pages, Posts, Media, Categories, Users, GrapesProjects],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [Header, Footer],
  plugins: [
    payloadSidebar({
      // Sort order for navigation groups
      groupOrder: {
        Content: 1,
        Users: 2,
        Settings: 3,
      },

      // Custom navigation links
      customLinks: [
        {
          label: 'Edit Andromeda Home (Grapes)',
          href: '/admin/grapes?key=andromeda&page=home-extra',
          group: 'Tools', icon: BookOpen
        },

        {
          label: 'Grapes Andromeda',
          href: '/admin/grapes?key=andromeda',
          group: 'Tools', icon: BookOpen
        },


        {
          label: 'Analytics',
          href: '/admin/analytics',
          group: 'Tools',
          icon: BarChart3,
        },
        {
          label: 'GrapeJS',
          href: '/admin/grapes',
          group: 'Tools',
          icon: BookOpen,
        },

        {
          label: 'Documentation',
          href: 'https://docs.example.com',
          group: 'Resources',
          external: true,
          icon: BookOpen,
        },
        {
          label: 'Editor',
          href: '/admin/editor',
          group: 'Content',
          icon: BookOpen,
        },
        {
          label: 'Andromeda Home',
          href: '/theme-andromeda',
          group: 'Content',
          icon: BookOpen,
        },
      ],

      // Custom navigation groups
      customGroups: [
        { label: 'Tools', order: 5 },
        { label: 'Resources', order: 99, defaultOpen: false },
      ],

      // Enable pin functionality (default: true)
      enablePinning: true,

      // Storage for pinned items
      pinnedStorage: 'preferences', // or 'localStorage'

      // CSS class prefix (default: 'nav')
      classPrefix: 'nav',

      // Custom CSS variables for badge colors
      cssVariables: {
        '--badge-red-bg': '#ef4444',
        '--badge-blue-bg': '#3b82f6',
      },
    }),
  ],
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${process.env.CRON_SECRET}`
      },
    },
    tasks: [],
  },
})
