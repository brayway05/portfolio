import {ImageIcon} from '@sanity/icons/Image'
import {defineField, defineType} from 'sanity'

export const photo = defineType({
  name: 'photo',
  type: 'document',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'image',
      type: 'image',
      description:
        'Upload the copy "npm run photos" puts in photos-ready/, not the original: originals can contain GPS data.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'alt',
      title: 'Alternative Text',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'medium',
      type: 'string',
      options: {
        list: [
          {title: 'Film', value: 'film'},
          {title: 'Digital', value: 'digital'},
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'order', type: 'number', description: 'Lower numbers appear first.'}),
  ],
  preview: {select: {title: 'alt', subtitle: 'medium', media: 'image'}},
})
