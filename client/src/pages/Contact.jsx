import { zodResolver } from '@hookform/resolvers/zod'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import PageHeader from '../components/layout/PageHeader'
import Button from '../components/ui/Button'
import { Field, Input, Textarea } from '../components/ui/Field'
import Spinner from '../components/ui/Spinner'
import api from '../lib/api'
import { useContent } from '../context/ContentContext'
import { useUI } from '../context/UIContext'

const BD_PHONE = /^(\+?88)?01[3-9]\d{8}$/

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter at least 2 characters.'),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address.')
    .email('Please enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || BD_PHONE.test(value), {
      message: 'Enter a valid Bangladeshi mobile number, e.g. 01712345678.',
    }),
  subject: z
    .string()
    .trim()
    .max(120, 'Please keep the subject to 120 characters or fewer.')
    .optional(),
  message: z
    .string()
    .trim()
    .min(10, 'Please tell us a little more — at least 10 characters.')
    .max(2000, 'Please keep your message to 2000 characters or fewer.'),
})

export default function Contact() {
  const { content, loading } = useContent()
  const { pushToast } = useUI()
  const contact = content.contact || {}

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', subject: '', message: '' },
  })

  const onSubmit = async (values) => {
    try {
      const { data } = await api.post('/content/contact', values)
      pushToast(data?.message || 'Thank you — your message is on its way.', 'success')
      reset()
    } catch (error) {
      pushToast(error.message, 'error')
    }
  }

  const details = [
    {
      key: 'email',
      label: 'Email',
      icon: Mail,
      value: contact.email,
      href: contact.email ? `mailto:${contact.email}` : undefined,
    },
    {
      key: 'phone',
      label: 'Phone',
      icon: Phone,
      value: contact.phone,
      href: contact.phone ? `tel:${contact.phone}` : undefined,
    },
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      icon: MessageCircle,
      value: contact.whatsapp,
      href: contact.whatsapp
        ? `https://wa.me/${String(contact.whatsapp).replace(/\D/g, '')}`
        : undefined,
    },
    { key: 'address', label: 'Studio', icon: MapPin, value: contact.address },
    { key: 'hours', label: 'Opening hours', icon: Clock, value: contact.hours },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Client services"
        title="Contact Us"
        description="Questions about a piece, an order or sizing? Our client services team is here to help."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
      />

      <section className="py-16 sm:py-20">
        <div className="container-shell grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          {/* Contact details */}
          <div>
            <h2 className="font-serif text-2xl text-brown sm:text-3xl">Reach us directly</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              We reply to every message — usually within one business day.
            </p>

            {loading ? (
              <div className="mt-8 flex justify-center border border-line/70 bg-ivory py-12">
                <Spinner />
              </div>
            ) : (
              <div className="mt-8 grid gap-4">
                {details.map(({ key, label, icon: Icon, value, href }) => (
                  <div key={key} className="flex items-start gap-4 border border-line/70 bg-ivory p-5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-tint text-gold-dark">
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <div className="min-w-0">
                      <p className="eyebrow">{label}</p>
                      {value ? (
                        href ? (
                          <a
                            href={href}
                            className="mt-1.5 block break-words text-sm text-brown transition-colors hover:text-gold-dark"
                          >
                            {value}
                          </a>
                        ) : (
                          <p className="mt-1.5 whitespace-pre-line text-sm text-brown">{value}</p>
                        )
                      ) : (
                        <p className="mt-1.5 text-sm text-muted/60">—</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-6 text-xs leading-relaxed text-muted">
              These contact details are editable placeholders and can be updated from the store dashboard
              at any time.
            </p>
          </div>

          {/* Message form */}
          <div className="border border-line bg-ivory p-6 shadow-soft sm:p-8">
            <h2 className="font-serif text-2xl text-brown sm:text-3xl">Send us a message</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Fill in the form below and we will be in touch.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Name" error={errors.name?.message} required>
                  <Input {...register('name')} autoComplete="name" placeholder="Your full name" />
                </Field>
                <Field label="Email" error={errors.email?.message} required>
                  <Input
                    type="email"
                    {...register('email')}
                    autoComplete="email"
                    placeholder="you@example.com"
                  />
                </Field>
                <Field label="Phone" hint="Optional" error={errors.phone?.message}>
                  <Input
                    {...register('phone')}
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="01XXXXXXXXX"
                  />
                </Field>
                <Field label="Subject" hint="Optional" error={errors.subject?.message}>
                  <Input {...register('subject')} placeholder="How can we help?" />
                </Field>
                <Field
                  label="Message"
                  error={errors.message?.message}
                  required
                  className="sm:col-span-2"
                >
                  <Textarea
                    rows={6}
                    {...register('message')}
                    placeholder="Tell us a little about what you need."
                  />
                </Field>
              </div>

              <div className="mt-7">
                <Button
                  type="submit"
                  variant="gold"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto"
                >
                  {isSubmitting ? 'Sending…' : 'Send message'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  )
}
