import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'instagramPost',
  title: 'Instagram Post',
  type: 'document',
  fields: [
    defineField({
      name: 'image',
      title: 'Image',
      description: 'Required for photos. For videos, this is the cover image shown while the video loads.',
      type: 'image',
      options: {hotspot: true},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'video',
      title: 'Video',
      description: 'Optional. Upload an MP4 (vertical, 9:16 works best, keep it small). It plays muted on a loop in place of the image.',
      type: 'file',
      options: {accept: 'video/*'},
    }),
    defineField({
      name: 'link',
      title: 'Link to post',
      type: 'url',
    }),
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      initialValue: 0,
    }),
  ],
  orderings: [
    {
      title: 'Order',
      name: 'orderAsc',
      by: [{field: 'order', direction: 'asc'}],
    },
  ],
  preview: {
    select: {title: 'order', media: 'image'},
    prepare({title, media}) {
      return {title: `Post ${title ?? ''}`, media}
    },
  },
})
