import {DocumentTextIcon} from '@sanity/icons'
import {defineField, defineType} from 'sanity'

// Poptávka vozu z panelu nabídky — zakládá ji server action, v Studiu jen ke čtení.
// Návštěvník vyplní jen zvolený kontakt (telefon, nebo e-mail); souhlas dává odesláním formuláře.
// Prázdná pole se skrývají: poznámka a zaškrtnutý souhlas jsou jen u starších poptávek (do 2026-12).
const jenSHodnotou = ({value}: {value?: unknown}) => value === undefined || value === ''

export const poptavka = defineType({
  name: 'poptavka',
  title: 'Poptávka vozu',
  type: 'document',
  icon: DocumentTextIcon,
  readOnly: true,
  fields: [
    defineField({name: 'vuz', title: 'Vůz', type: 'reference', to: [{type: 'vuz'}], weak: true}),
    defineField({name: 'nazevVozu', title: 'Název vozu v době poptávky', type: 'string'}),
    defineField({name: 'barva', type: 'string'}),
    defineField({name: 'pohon', type: 'string'}),
    defineField({name: 'jmeno', title: 'Jméno a příjmení', type: 'string'}),
    defineField({
      name: 'kontakt',
      title: 'Jak se ozvat',
      type: 'string',
      options: {list: [{title: 'Zavolat', value: 'telefon'}, {title: 'Napsat e-mail', value: 'email'}]},
    }),
    defineField({name: 'telefon', type: 'string', hidden: jenSHodnotou}),
    defineField({name: 'email', title: 'E-mail', type: 'string', hidden: jenSHodnotou}),
    defineField({name: 'poznamka', title: 'Poznámka (starší poptávky)', type: 'text', hidden: jenSHodnotou}),
    defineField({name: 'souhlas', title: 'Souhlas zaškrtnutý (starší poptávky)', type: 'boolean', hidden: jenSHodnotou}),
    defineField({name: 'vytvoreno', title: 'Odesláno', type: 'datetime'}),
  ],
  orderings: [{title: 'Nejnovější', name: 'vytvoreno', by: [{field: 'vytvoreno', direction: 'desc'}]}],
  preview: {
    select: {title: 'jmeno', vuz: 'nazevVozu', vytvoreno: 'vytvoreno', kontakt: 'kontakt', telefon: 'telefon', email: 'email'},
    prepare: ({title, vuz, vytvoreno, kontakt, telefon, email}) => ({
      title,
      subtitle: [vuz, kontakt === 'email' ? email : telefon, vytvoreno && new Date(vytvoreno).toLocaleString('cs-CZ')].filter(Boolean).join(' · '),
    }),
  },
})
