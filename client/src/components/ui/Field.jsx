import { forwardRef } from 'react'
import { classNames } from '../../lib/format'

/** Wraps a form control with its label and validation message. */
export function Field({ label, error, hint, required, children, className }) {
  return (
    <label className={classNames('block', className)}>
      {label && (
        <span className="field-label">
          {label}
          {required && <span className="ml-1 text-gold-dark">*</span>}
        </span>
      )}
      {children}
      {error ? (
        <span className="mt-1.5 block text-xs text-[#B4553F]">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs text-muted">{hint}</span>
      ) : null}
    </label>
  )
}

export const Input = forwardRef(function Input({ className, invalid, ...rest }, ref) {
  return (
    <input
      ref={ref}
      className={classNames('field-input', invalid && 'border-[#B4553F]', className)}
      {...rest}
    />
  )
})

export const Textarea = forwardRef(function Textarea({ className, invalid, rows = 4, ...rest }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={classNames('field-input resize-y', invalid && 'border-[#B4553F]', className)}
      {...rest}
    />
  )
})

export const Select = forwardRef(function Select({ className, invalid, children, ...rest }, ref) {
  return (
    <select
      ref={ref}
      className={classNames('field-input cursor-pointer', invalid && 'border-[#B4553F]', className)}
      {...rest}
    >
      {children}
    </select>
  )
})

export const Checkbox = forwardRef(function Checkbox({ label, className, ...rest }, ref) {
  return (
    <label className={classNames('flex cursor-pointer items-center gap-2.5 text-sm text-brown/80', className)}>
      <input
        ref={ref}
        type="checkbox"
        className="h-4 w-4 accent-[#B99A5B] focus:outline-none"
        {...rest}
      />
      {label && <span>{label}</span>}
    </label>
  )
})
