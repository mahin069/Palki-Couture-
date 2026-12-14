import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Save, Trash2, TriangleAlert } from 'lucide-react'

import api from '../../lib/api'
import Button from '../../components/ui/Button'
import { Checkbox, Field, Input, Textarea } from '../../components/ui/Field'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { useUI } from '../../context/UIContext'

const isTruthy = (value) => value === true || value === 'true'

/** Normalises the stored FAQ value (array or JSON string) into rows. */
const parseFaq = (value) => {
  const toRows = (list) =>
    Array.isArray(list)
      ? list.map((item) => ({ question: item?.question || '', answer: item?.answer || '' }))
      : []
  if (Array.isArray(value)) return toRows(value)
  if (typeof value === 'string' && value.trim()) {
    try {
      return toRows(JSON.parse(value))
    } catch {
      return []
    }
  }
  return []
}

const GROUPS = [
  {
    title: 'Brand',
    description: 'The store name and tagline used across the site and metadata.',
    fields: [
      { key: 'brand.name', label: 'Brand name', type: 'text' },
      { key: 'brand.tagline', label: 'Tagline', type: 'text' },
      { key: 'brand.aboutShort', label: 'Short about', type: 'textarea', rows: 3, hint: 'A brief, one-or-two line description of the brand.' },
    ],
  },
  {
    title: 'Announcement',
    description: 'The strip shown at the very top of every page.',
    fields: [{ key: 'announcement.text', label: 'Announcement text', type: 'text', hint: 'e.g. Complimentary delivery on orders over BDT 5,000' }],
  },
  {
    title: 'Contact',
    description: 'How customers reach you. Shown on the contact page and footer.',
    fields: [
      { key: 'contact.email', label: 'Email', type: 'text' },
      { key: 'contact.phone', label: 'Phone', type: 'text' },
      { key: 'contact.whatsapp', label: 'WhatsApp', type: 'text' },
      { key: 'contact.hours', label: 'Opening hours', type: 'text' },
      { key: 'contact.address', label: 'Address', type: 'textarea', rows: 2, hint: 'Full business address.' },
    ],
  },
  {
    title: 'Social',
    description: 'Social profile links. Enter full URLs including https://',
    fields: [
      { key: 'social.instagram', label: 'Instagram URL', type: 'text' },
      { key: 'social.facebook', label: 'Facebook URL', type: 'text' },
      { key: 'social.tiktok', label: 'TikTok URL', type: 'text' },
      { key: 'social.youtube', label: 'YouTube URL', type: 'text' },
    ],
  },
  {
    title: 'Commerce',
    description: 'Delivery charges, free-delivery threshold and the payment methods you accept.',
    fields: [
      { key: 'commerce.deliveryCharge', label: 'Delivery charge (৳)', type: 'number' },
      { key: 'commerce.freeDeliveryThreshold', label: 'Free delivery over (৳)', type: 'number', hint: 'Orders at or above this value ship free.' },
      { key: 'commerce.codEnabled', label: 'Cash on Delivery', type: 'boolean' },
      { key: 'commerce.bkashEnabled', label: 'bKash', type: 'boolean' },
      { key: 'commerce.nagadEnabled', label: 'Nagad', type: 'boolean' },
      { key: 'commerce.cardEnabled', label: 'Debit / Credit Card', type: 'boolean' },
    ],
  },
  {
    title: 'Homepage promo',
    description: 'The promotional block featured on the home page.',
    fields: [
      { key: 'homepage.promoEyebrow', label: 'Promo eyebrow', type: 'text' },
      { key: 'homepage.promoTitle', label: 'Promo title', type: 'text' },
      { key: 'homepage.promoText', label: 'Promo text', type: 'textarea', rows: 3 },
    ],
  },
  {
    title: 'About',
    description: 'The story and values told on the about page.',
    fields: [
      { key: 'about.story', label: 'Our story', type: 'textarea', rows: 4 },
      { key: 'about.philosophy', label: 'Philosophy', type: 'textarea', rows: 4 },
      { key: 'about.mission', label: 'Mission', type: 'textarea', rows: 3 },
      { key: 'about.values', label: 'Values', type: 'textarea', rows: 3 },
      { key: 'about.craft', label: 'Craft', type: 'textarea', rows: 4 },
    ],
  },
  {
    title: 'Policies',
    description: 'Shipping, exchange, return, payment and size-guide policies. Plain text is fine.',
    fields: [
      { key: 'policy.shipping', label: 'Shipping policy', type: 'textarea', rows: 4 },
      { key: 'policy.exchange', label: 'Exchange policy', type: 'textarea', rows: 4 },
      { key: 'policy.returns', label: 'Returns policy', type: 'textarea', rows: 4 },
      { key: 'policy.payment', label: 'Payment policy', type: 'textarea', rows: 4 },
      { key: 'policy.sizeGuide', label: 'Size guide', type: 'textarea', rows: 4 },
    ],
  },
  {
    title: 'Newsletter',
    description: 'Copy shown above the newsletter sign-up form.',
    fields: [
      { key: 'newsletter.title', label: 'Title', type: 'text' },
      { key: 'newsletter.subtitle', label: 'Subtitle', type: 'textarea', rows: 2 },
    ],
  },
]

function Section({ title, description, children }) {
  return (
    <section className="border border-line bg-ivory p-5 sm:p-6">
      <header className="mb-5 border-b border-line pb-4">
        <h2 className="font-serif text-xl text-brown">{title}</h2>
        {description && <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>}
      </header>
      {children}
    </section>
  )
}

/** No-code editor for every editable store setting and policy. */
export default function ContentEditor() {
  const queryClient = useQueryClient()
  const { pushToast } = useUI()
  const [form, setForm] = useState({})

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-content'],
    queryFn: async () => {
      const { data: res } = await api.get('/admin/content')
      return res.data || {}
    },
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })

  useEffect(() => {
    if (!data) return
    setForm({ ...data, 'faq.items': parseFaq(data['faq.items']) })
  }, [data])

  const saveMutation = useMutation({
    mutationFn: (payload) => api.put('/admin/content', payload),
    onSuccess: () => {
      pushToast('Store content saved.', 'success')
      queryClient.invalidateQueries({ queryKey: ['admin-content'] })
    },
    onError: (err) => pushToast(err.message, 'error'),
  })

  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const faq = form['faq.items'] || []
  const setFaq = (items) => setField('faq.items', items)

  const renderField = (field) => {
    if (field.type === 'boolean') {
      return (
        <div key={field.key} className="flex items-center sm:col-span-2">
          <Checkbox
            label={field.label}
            checked={isTruthy(form[field.key])}
            onChange={(event) => setField(field.key, event.target.checked)}
          />
        </div>
      )
    }

    const span = field.type === 'textarea' ? 'sm:col-span-2' : ''
    const value = form[field.key] ?? ''

    return (
      <Field key={field.key} className={span} label={field.label} hint={field.hint}>
        {field.type === 'textarea' ? (
          <Textarea rows={field.rows || 3} value={value} onChange={(event) => setField(field.key, event.target.value)} />
        ) : field.type === 'number' ? (
          <Input
            type="number"
            min="0"
            step="0.01"
            value={value}
            onChange={(event) => setField(field.key, event.target.value)}
          />
        ) : (
          <Input value={value} onChange={(event) => setField(field.key, event.target.value)} />
        )}
      </Field>
    )
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="h-6 w-6" />
      </div>
    )
  }

  if (isError) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title="Couldn’t load content"
        description={error?.message || 'Something went wrong. Please try again.'}
      />
    )
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Store</p>
          <h1 className="mt-2 font-serif text-3xl text-brown sm:text-4xl">Content & policies</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Manage the words, prices and policies of your store without touching code. Changes go live
            across the storefront as soon as you save.
          </p>
        </div>
        <Button variant="gold" onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending}>
          {saveMutation.isPending ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" strokeWidth={1.6} />}
          Save changes
        </Button>
      </header>

      <div className="space-y-6">
        {GROUPS.map((group) => (
          <Section key={group.title} title={group.title} description={group.description}>
            <div className="grid gap-5 sm:grid-cols-2">{group.fields.map(renderField)}</div>
          </Section>
        ))}

        <Section
          title="FAQ"
          description="Questions and answers shown on the FAQ page. Order determines display order."
        >
          <div className="space-y-3">
            {faq.length === 0 && <p className="text-sm text-muted">No questions yet. Add one below.</p>}
            {faq.map((item, index) => (
              <div key={index} className="space-y-3 border border-line bg-cream p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-luxe text-muted">Question {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => setFaq(faq.filter((_, i) => i !== index))}
                    aria-label={`Remove question ${index + 1}`}
                    className="flex h-8 w-8 items-center justify-center text-muted transition-colors hover:text-[#9A4331]"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
                <Field label="Question">
                  <Input
                    value={item.question}
                    onChange={(event) =>
                      setFaq(faq.map((row, i) => (i === index ? { ...row, question: event.target.value } : row)))
                    }
                  />
                </Field>
                <Field label="Answer">
                  <Textarea
                    rows={3}
                    value={item.answer}
                    onChange={(event) =>
                      setFaq(faq.map((row, i) => (i === index ? { ...row, answer: event.target.value } : row)))
                    }
                  />
                </Field>
              </div>
            ))}
            <Button variant="outline" onClick={() => setFaq([...faq, { question: '', answer: '' }])}>
              <Plus className="h-4 w-4" strokeWidth={1.6} /> Add question
            </Button>
          </div>
        </Section>
      </div>

      <div className="flex justify-end">
        <Button variant="gold" onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending}>
          {saveMutation.isPending ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" strokeWidth={1.6} />}
          Save changes
        </Button>
      </div>
    </section>
  )
}
