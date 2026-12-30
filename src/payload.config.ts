import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import { BlogCategories } from './collections/BlogCategories'
import { BlogPosts } from './collections/BlogPosts'
import { ContactInquiries } from './collections/ContactInquiries'
import { Media } from './collections/Media'
import { Portfolio } from './collections/Portfolio'
import { Services } from './collections/Services'
import { Users } from './collections/Users'
import { AboutUs } from './globals/AboutUs'
import { ContactFormConfig } from './globals/ContactFormConfig'
import { ContactInfo } from './globals/ContactInfo'
import { FaqContent } from './globals/FaqContent'
import { HeroSection } from './globals/HeroSection'
import { OwnerProfile } from './globals/OwnerProfile'
import { PageSeo } from './globals/PageSeo'
import { PrivacyPolicy } from './globals/PrivacyPolicy'
import { SiteBranding } from './globals/SiteBranding'
import { SiteState } from './globals/SiteState'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const allowedOrigins = Array.from(
  new Set(
    [
      process.env.NEXT_PUBLIC_SERVER_URL,
      process.env.NEXT_PUBLIC_SITE_URL,
      'https://nextad.in',
      'https://www.nextad.in',
      ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:3000'] : []),
    ]
      .filter((value): value is string => Boolean(value && value.trim()))
      .map((value) => value.trim().replace(/\/+$/, '')),
  ),
)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL,
  cors: allowedOrigins,
  csrf: allowedOrigins,
  admin: {
    user: Users.slug,
    components: {
      views: {
        dashboard: {
          Component: '/src/components/admin/CustomAdminLayout',
        },
        login: {
          Component: '/src/components/admin/AdminLoginView',
        },
        logout: {
          Component: '/src/components/admin/AdminLogoutView',
        },
        unauthorized: {
          Component: '/src/components/admin/AdminUnauthorizedView',
        },
        heroSection: {
          Component: '/src/components/admin/HeroEditFormView',
          path: '/hero-section',
          exact: true,
        },
        aboutUs: {
          Component: '/src/components/admin/AboutUsAdminViewServer',
          path: '/about-us',
          exact: true,
        },
        seo: {
          Component: '/src/components/admin/SeoAdminViewServer',
          path: '/seo',
          exact: true,
        },
        services: {
          Component: '/src/components/admin/ServiceAdminViewServer',
          path: '/services',
          exact: true,
        },
        blogPosts: {
          Component: '/src/components/admin/BlogAdminViewServer',
          path: '/blog-posts',
          exact: true,
        },
        portfolio: {
          Component: '/src/components/admin/PortfolioAdminViewServer',
          path: '/portfolio',
          exact: true,
        },
        owner: {
          Component: '/src/components/admin/OwnerAdminViewServer',
          path: '/owner',
          exact: true,
        },
        users: {
          Component: '/src/components/admin/UsersAdminViewServer',
          path: '/users',
          exact: true,
        },
        inquiries: {
          Component: '/src/components/admin/InquiriesAdminViewServer',
          path: '/inquiries',
          exact: true,
        },
        contactDetails: {
          Component: '/src/components/admin/ContactDetailsAdminViewServer',
          path: '/contact-details',
          exact: true,
        },
        faq: {
          Component: '/src/components/admin/FaqAdminViewServer',
          path: '/faq',
          exact: true,
        },
        privacyPolicy: {
          Component: '/src/components/admin/PrivacyPolicyAdminViewServer',
          path: '/privacy-policy',
          exact: true,
        },
      },
    },
    importMap: {
      autoGenerate: false,
      baseDir: path.resolve(dirname, '..'),
      importMapFile: path.resolve(
        dirname,
        'app/(payload)/admin/importMap.js',
      ),
    },
  },
  collections: [Users, Media, Services, BlogPosts, BlogCategories, Portfolio, ContactInquiries],
  globals: [
    HeroSection,
    AboutUs,
    PageSeo,
    SiteState,
    OwnerProfile,
    ContactFormConfig,
    ContactInfo,
    SiteBranding,
    FaqContent,
    PrivacyPolicy,
  ],
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  editor: lexicalEditor(),
  plugins: [
    s3Storage({
      bucket: process.env.S3_BUCKET || 'nextad-media',
      collections: {
        media: true,
      },
      config: {
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
        endpoint: process.env.S3_ENDPOINT,
        forcePathStyle: true,
        region: process.env.S3_REGION || 'auto',
      },
      signedDownloads: true,
    }),
  ],
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
