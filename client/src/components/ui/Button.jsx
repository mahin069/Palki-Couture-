import { Link } from 'react-router-dom'
import { classNames } from '../../lib/format'

const VARIANTS = {
  primary: 'btn-primary',
  gold: 'btn-gold',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
}

/**
 * Brand button. Renders a <button>, <a> or react-router <Link> depending on
 * whether `to`/`href` is supplied, so the same visual language is reused.
 */
export default function Button({ to, href, variant = 'primary', className, children, type, ...rest }) {
  const classes = classNames(VARIANTS[variant] || VARIANTS.primary, className)
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <button type={type || 'button'} className={classes} {...rest}>
      {children}
    </button>
  )
}
