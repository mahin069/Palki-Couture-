import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import api from '../lib/api'
import { useUI } from '../context/UIContext'
import Button from '../components/ui/Button'
import { Field, Input } from '../components/ui/Field'
import PageHeader from '../components/layout/PageHeader'

const newPasswordSchema = z
  .object({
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

const emailSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
})

/** Card wrapper used by both reset modes. */
function AuthCard({ children }) {
  return (
    <section className="bg-cream">
      <div className="container-shell flex min-h-[50vh] items-center justify-center py-14 sm:py-20">
        <div className="w-full max-w-md animate-fade-up border border-line bg-ivory px-6 py-10 shadow-soft sm:px-10">
          {children}
        </div>
      </div>
    </section>
  )
}

/** Step 2 — user arrives with a reset token and chooses a new password. */
function NewPasswordForm({ token }) {
  const navigate = useNavigate()
  const { pushToast } = useUI()
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  const onSubmit = async (values) => {
    setSubmitting(true)
    try {
      const { data } = await api.post('/auth/reset-password', {
        token,
        password: values.password,
      })
      pushToast(data?.message || 'Your password has been reset', 'success')
      navigate('/login')
    } catch (error) {
      pushToast(error.message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthCard>
      <p className="eyebrow">Secure your account</p>
      <h2 className="mt-4 font-serif text-3xl text-brown">Set a new password</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Choose a new password with at least 8 characters, including a letter and a number.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
        <Field label="New password" error={errors.password?.message} required>
          <Input
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            invalid={Boolean(errors.password)}
            {...register('password')}
          />
        </Field>

        <Field label="Confirm new password" error={errors.confirmPassword?.message} required>
          <Input
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            invalid={Boolean(errors.confirmPassword)}
            {...register('confirmPassword')}
          />
        </Field>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Updating…' : 'Reset Password'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        <Link
          to="/login"
          className="text-brown underline-offset-4 transition-colors hover:text-gold-dark hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </AuthCard>
  )
}

/** Step 1 — user requests a reset link by email. */
function RequestForm() {
  const { pushToast } = useUI()
  const [submitting, setSubmitting] = useState(false)
  const [devUrl, setDevUrl] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = async (values) => {
    setSubmitting(true)
    setDevUrl('')
    try {
      const { data } = await api.post('/auth/forgot-password', { email: values.email })
      pushToast(data?.message || 'If that email exists, a reset link is on its way', 'success')
      if (import.meta.env.DEV && data?.devResetUrl) setDevUrl(data.devResetUrl)
    } catch (error) {
      pushToast(error.message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthCard>
      <p className="eyebrow">Recover access</p>
      <h2 className="mt-4 font-serif text-3xl text-brown">Reset your password</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Enter the email associated with your account and we will send you a link to reset your password.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
        <Field label="Email" error={errors.email?.message} required>
          <Input
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            invalid={Boolean(errors.email)}
            {...register('email')}
          />
        </Field>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Sending…' : 'Send Reset Link'}
        </Button>
      </form>

      {import.meta.env.DEV && devUrl && (
        <div className="mt-6 border border-line bg-sand/60 px-4 py-3 text-xs leading-relaxed text-muted">
          <p className="text-[10px] uppercase tracking-luxe text-brown/70">Dev reset link</p>
          <a
            href={devUrl}
            className="mt-1.5 block break-all text-gold-dark underline underline-offset-2 hover:text-brown"
          >
            {devUrl}
          </a>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        Remembered it?{' '}
        <Link
          to="/login"
          className="text-brown underline-offset-4 transition-colors hover:text-gold-dark hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </AuthCard>
  )
}

/** Password recovery page with token (set new) and email (request) modes. */
export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  return (
    <>
      <PageHeader
        eyebrow="Client services"
        title={token ? 'Set a New Password' : 'Reset Your Password'}
        description={
          token
            ? 'Choose a fresh password for your Palki Couture account.'
            : 'We will help you regain access to your account in a moment.'
        }
        align="center"
      />
      {token ? <NewPasswordForm token={token} /> : <RequestForm />}
    </>
  )
}
