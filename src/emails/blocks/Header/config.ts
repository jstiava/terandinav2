import type { Block } from 'payload'


export const EmailHeader: Block = {
  slug: 'emailHeader',
  interfaceName: 'EmailHeaderBlock',
  // imageURL: '/blocks/Content.png',
  fields: [
    {
      name: 'title',
      type: 'text',
    },
     {
      name: 'subtitle',
      type: 'text',
    },
  ],
}
