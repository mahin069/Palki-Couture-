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
  'editorial fashion photograph of an elegant South Asian woman in a champagne-gold embroidered saree, soft warm studio light, muted beige backdrop, luxury boutique campaign',
  'portrait_16_9',
)

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

/** Split editorial sign-in page: image panel + React Hook Form credentials. */
export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const { pushToast } = useUI()
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values) => {
    setSubmitting(true)
    try {
      await login(values)
      pushToast('Welcome back', 'success')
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
      <div className="relative hidden min-h-[640px] overflow-hidden bg-sand lg:block">
        <img src={AUTH_IMAGE} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-brown-deep/80 via-brown-deep/10 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-12">
          <p className="eyebrow text-gold-soft">Palki Couture</p>
          <h2 className="mt-4 max-w-sm font-serif text-3xl leading-tight text-cream">
            Where every thread tells a story.
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/80">
            Sign in to revisit your orders, saved pieces and delivery details.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center px-5 py-16 sm:px-8 lg:py-24">
        <div className="w-full max-w-md animate-fade-up">
          <p className="eyebrow">Welcome back</p>
          <h1 className="mt-4 font-serif text-4xl text-brown">Sign In</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Access your account to manage orders, addresses and your wishlist.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
            <Field label="Email" error={errors.email?.message} required>
              <Input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                invalid={Boolean(errors.email)}
                {...register('email')}
              />
            </Field>

            <Field label="Password" error={errors.password?.message} required>
              <Input
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                invalid={Boolean(errors.password)}
                {...register('password')}
              />
            </Field>

            <div className="flex justify-end">
              <Link
                to="/reset-password"
                className="text-[11px] uppercase tracking-luxe text-gold-dark transition-colors hover:text-brown"
              >
                Forgot your password?
              </Link>
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            New to Palki Couture?{' '}
            <Link
              to="/register"
              className="text-brown underline-offset-4 transition-colors hover:text-gold-dark hover:underline"
            >
              Create an account
            </Link>
          </p>

          {import.meta.env.DEV && (
            <div className="mt-8 border border-line bg-sand/60 px-4 py-3 text-xs leading-relaxed text-muted">
              <p className="text-[10px] uppercase tracking-luxe text-brown/70">Demo accounts</p>
              <p className="mt-1.5">admin@palkicouture.test / Admin@12345</p>
              <p>customer@palkicouture.test / Customer@123</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
