import type { CollectionConfig, GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { menuItem } from '@/fields/menuItem'

export const Search: CollectionConfig = {
    slug: 'search',
    admin: {
        group: 'Search'
    },
    access: {
        read: () => true,
    },
    fields: [
        {
            name: "text",
            type: "text"
        },
        {
            name: "quantity",
            type: "number"
        },
    ],
}
