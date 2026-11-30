
import { config } from '@/fields/fallbackLexical'
import { LexicalBlocksFeature, LexicalTextStateFeature } from '@/fields/LexicalBlocksFeature'
import { lexicalEditor, TextStateFeature } from '@payloadcms/richtext-lexical'

export const defaultLexical = lexicalEditor({
  ...config,
  features: [
    ...config.features,
    LexicalBlocksFeature,
    LexicalTextStateFeature
  ]
})


