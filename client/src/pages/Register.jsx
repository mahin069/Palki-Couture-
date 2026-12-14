import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import Button from '../components/ui/Button'
import { Field, Input } from '../components/ui/Field'

const img = (prompt, size = 'portrait_16_9') =>
  `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(
    prompt,
  )}&image_size=${size}`

const AUTH_IMAGE = img(
  'editorial fashion photograph of a South Asian woman in a soft ivory linen co-ord set beside fresh flowers, warm natural light, minimal beige interior, luxury boutique catalogue',
  'portrait_16_9',
)

const PHONE_REGEX = /^(\+?88)?01[3-9]\d{8}$/

const schema = z
  .object({
    name: z.string().min(2, 'Please enter your full name'),
    email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
    phone: z
      .string()
      .optional()
      .refine((value) => !value || PHONE_REGEX.test(value), 'Enter a valid Bangladeshi mobile number'),
    password: z
      .string()
      .min(8, 'At least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/\d/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

/** Split editorial registration page: image panel + React Hook Form sign-up. */
export default function Register() {
  const navigate = useNavigate()
  const location = useLocation()
  const { register: registerUser } = useAuth()
  const { pushToast } = useUI()
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', password: '', confirmPassword: '' },
  })

  const onSubmit = async (values) => {
    setSubmitting(true)
    try {
      await registerUser({
        name: values.name,
        email: values.email,
        phone: values.phone?.trim() || undefined,
        password: values.password,
      })
      pushToast('Welcome to Palki Couture', 'success')
      navigate(location.state?.from || '/account', { replace: true })
    } catch (error) {
      pushToast(error.message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid bg-cream lg:grid-cols-2">
      {/* Editorial panel */}
      <div className="relative hidden min-h-[720px] overflow-hidden bg-sand lg:block">
        <img src={AUTH_IMAGE} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-brown-deep/80 via-brown-deep/10 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-12">
          <p className="eyebrow text-gold-soft">Join the house</p>
          <h2 className="mt-4 max-w-sm font-serif text-3xl leading-tight text-cream">
            Begin your Palki Couture journey.
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/80">
            Create an account for faster checkout, order tracking and a personal wishlist.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center px-5 py-16 sm:px-8 lg:py-24">
        <div className="w-full max-w-md animate-fade-up">
          <p className="eyebrow">Create an account</p>
          <h1 className="mt-4 font-serif text-4xl text-brown">Register</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            A few details and you are ready to shop the collection.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
            <Field label="Full name" error={errors.name?.message} required>
              <Input
                autoComplete="name"
                placeholder="Your name"
                invalid={Boolean(errors.name)}
                {...register('name')}
              />
            </Field>

            <Field label="Email" error={errors.email?.message} required>
              <Input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                invalid={Boolean(errors.email)}
                {...register('email')}
              />
            </Field>

            <Field label="Phone" error={errors.phone?.message} hint="Optional · e.g. 01XXXXXXXXX">
              <Input
                type="tel"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                invalid={Boolean(errors.phone)}
                {...register('phone')}
              />
            </Field>

            <Field
              label="Password"
              error={errors.password?.message}
              hint="Minimum 8 characters with a letter and a number"
              required
            >
              <Input
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                invalid={Boolean(errors.password)}
                {...register('password')}
              />
            </Field>

            <Field label="Confirm password" error={errors.confirmPassword?.message} required>
              <Input
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                invalid={Boolean(errors.confirmPassword)}
                {...register('confirmPassword')}
              />
            </Field>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Creating account…' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-brown underline-offset-4 transition-colors hover:text-gold-dark hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
