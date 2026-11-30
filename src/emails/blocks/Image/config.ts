import type { Block } from 'payload'


export const EmailImage: Block = {
    slug: 'emailImage',
    interfaceName: 'EmailImageBlock',
    // imageURL: '/blocks/Content.png',
    fields: [
        {
            name: 'media',
            type: 'upload',
            relationTo: 'media',
            required: false,
            filterOptions: {
                mimeType: {
                    contains: 'image',
                },
            }, 
        },
        {
            name: "props",
            type: "json",
            defaultValue: {
                width: 100,
                height: 100
            }
        }
    ],
}
