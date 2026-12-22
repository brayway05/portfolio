import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'

// Only one of these should exist, so it gets a fixed ID and no create/delete actions.
const SINGLETON = 'siteSettings'

export default defineConfig({
  name: 'default',
  title: 'Portfolio',

  projectId: 'tuz56r95',
  dataset: 'production',

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Site Settings')
              .id(SINGLETON)
              .child(S.document().schemaType(SINGLETON).documentId(SINGLETON)),
            S.divider(),
            ...S.documentTypeListItems().filter((item) => item.getId() !== SINGLETON),
          ]),
    }),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({schemaType}) => schemaType !== SINGLETON),
  },

  document: {
    actions: (actions, {schemaType}) =>
      schemaType === SINGLETON
        ? actions.filter(({action}) => action && !['duplicate', 'delete', 'unpublish'].includes(action))
        : actions,
  },
})
