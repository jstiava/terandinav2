import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Content } from '../../blocks/Content/config'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
} from '@payloadcms/plugin-seo/fields'
import { Carousel } from '@/blocks/Carousel/config'
import { Row } from '@/blocks/Row/config'
import { Catalog } from '@/blocks/Catalog/config'
import { compileTailwind } from '@/blocks/Content/compileTailwind'
import { slugify } from '@/utilities/slugify'

export const blocks = [
  Carousel,
  Content,
  Row,
  Catalog
]

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    group: 'Content',
    components: {
      edit: {
        beforeDocumentControls: [
          '@/components/AutoSaveIndicator',
          '@/components/RevertToLastPublishedButton'
        ]
      },
      listMenuItems: ['@/components/QuickAddPage'],
    },
    defaultColumns: ['title', '_status', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            {
              name: 'title',
              type: 'text',
            },
            MetaDescriptionField({
              hasGenerateFn: true,
              overrides: {
                minLength: 100,
                maxLength: 150,
                name: 'description',
              },
            }),
            MetaImageField({
              relationTo: 'media',
            }),
            {
              name: 'publishedAt',
              type: 'date',
              admin: {
                position: 'sidebar',
              },
            },
            {
              name: 'slug',
              type: 'text',
              required: true,
              admin: {
                position: 'sidebar',
              },
            },
          ],
        },
        {
          fields: [
            {
              name: 'blocks',
              label: "Page content blocks",
              type: 'blocks',
              blocks,
              required: false,
              admin: {
                initCollapsed: false,
              },
            },
            {
              type: 'collapsible',
              label: "Advanced layout & styling",
              admin: {
                initCollapsed: true
              },
              fields: [
                {
                  name: "className",
                  type: "textarea",
                  admin: {
                    description: 'Use Tailwind class names. See changes in compiled styles below. Common classes will not appear below if they are apart of the global stylesheet. Open Tailwind cheatsheet: https://nerdcave.com/tailwind-cheat-sheet.'
                  },
                },
                {
                  name: 'compiledStyles',
                  type: 'json',
                  admin: {
                    hidden: false,
                    readOnly: true,
                    className: "js-custom-json-admin-field",
                    description: "The compiler reduces to inline css elements where possible. Responsive styles and hover actions are rendered as pure CSS snippets alongside the block."
                  },
                  hooks: {
                    beforeChange: [
                      async ({ siblingData }) => {
                        const styles = await compileTailwind({
                          id: String(siblingData.id),
                          className: String(siblingData?.className ?? '')
                        });
                        return styles
                      },
                    ],
                  },
                }
              ]
            }
          ],
          label: 'Page Content',
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
    beforeValidate: [
      ({ data }) => {
        if (!data) {
          return data
        }
        if ((!data.slug || data.slug == '') && data.name) {
          data.slug = slugify(data.name)
        }
        return data
      },
    ],
  },
  versions: {
    drafts: {
      autosave: true,
      // schedulePublish: true,
    },
    maxPerDoc: 5,
  },
}
