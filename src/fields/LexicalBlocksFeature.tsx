
import { BlocksFeature, TextStateFeature } from '@payloadcms/richtext-lexical'
import { MediaBlock } from '@/blocks/MediaBlock/config'
import { ButtonBlock } from '@/blocks/Button/config'

export const LexicalBlocksFeature = BlocksFeature({
  blocks: [MediaBlock, ButtonBlock],
})


// SPECIAL-NOTE:  Add to the identical item in richText/index
export const LexicalTextStateFeature = TextStateFeature({
  state: {
    highlight: {
      muted: {
        label: 'Muted',
        css: { opacity: '0.5' },
        // className: 'opacity-50',
      },
    },
  } as const
}) ;
