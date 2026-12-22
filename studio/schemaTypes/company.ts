import {CaseIcon} from '@sanity/icons/Case'
import {defineField, defineType} from 'sanity'

export const company = defineType({
  name: 'company',
  type: 'document',
  icon: CaseIcon,
  fields: [
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'order', type: 'number', description: 'Lower numbers appear first.'}),
  ],
})
