import {defineField, defineType} from 'sanity'

export const POHONY_NAPRAV = [
  {title: '4x2', value: '4x2'},
  {title: '4x4', value: '4x4'},
]

const czk = new Intl.NumberFormat('cs-CZ', {style: 'currency', currency: 'CZK', maximumFractionDigits: 0})

export const motorizace = defineType({
  name: 'motorizace',
  type: 'object',
  fields: [
    defineField({
      name: 'pohon',
      type: 'string',
      options: {list: POHONY_NAPRAV, layout: 'radio', direction: 'horizontal'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'cena',
      description: 'V Kč včetně DPH',
      type: 'number',
      validation: (rule) => rule.required().positive().integer(),
    }),
    defineField({
      name: 'spotreba',
      title: 'Spotřeba (l/100 km)',
      description: 'Kombinovaná spotřeba podle WLTP, např. 5,6',
      type: 'number',
      validation: (rule) => rule.positive(),
    }),
    defineField({
      name: 'emise',
      title: 'Emise CO₂ (g/km)',
      description: 'Kombinované emise podle WLTP v gramech na kilometr, jak je uvádí ceník (elektromobil 0)',
      type: 'number',
      validation: (rule) => rule.min(0).integer(),
    }),
  ],
  preview: {
    select: {pohon: 'pohon', cena: 'cena', spotreba: 'spotreba', emise: 'emise'},
    prepare({pohon, cena, spotreba, emise}) {
      return {
        title: [pohon, typeof cena === 'number' ? czk.format(cena) : undefined].filter(Boolean).join(' · '),
        subtitle: [spotreba && `${spotreba} l/100 km`, emise && `${emise} g/km`].filter(Boolean).join(' · '),
      }
    },
  },
})
