import Button from './Button'

/** Consistent empty / error state used across catalog and account pages. */
export default function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-20 text-center ${className || ''}`}>
      {Icon && (
        <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-line bg-ivory text-gold-dark">
          <Icon className="h-6 w-6" strokeWidth={1.4} />
        </span>
      )}
      <h3 className="font-serif text-2xl text-brown">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>}
      {action && (
        <div className="mt-7">
          {action.to ? (
            <Button to={action.to} onClick={action.onClick}>
              {action.label}
            </Button>
          ) : (
            <Button onClick={action.onClick}>{action.label}</Button>
          )}
        </div>
      )}
    </div>
  )
}
