import { classNames } from '../../lib/format'

/** Circular colour chip used on cards and the product detail selector. */
export default function ColorSwatch({ color, hex, active, size = 'md', className, ...rest }) {
  const dimension = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5'
  return (
    <span
      title={color}
      className={classNames(
        'inline-flex items-center justify-center rounded-full border transition-all duration-300',
        active ? 'border-gold-dark p-[3px]' : 'border-transparent p-[3px]',
        className,
      )}
      {...rest}
    >
      <span
        className={classNames(dimension, 'block rounded-full border border-black/10')}
        style={{ backgroundColor: hex || '#cfc4ad' }}
      />
    </span>
  )
}
