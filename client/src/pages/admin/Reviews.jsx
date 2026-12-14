import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Star, Trash2, TriangleAlert, X } from 'lucide-react'

import api from '../../lib/api'
import { classNames, formatDate } from '../../lib/format'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Stars from '../../components/ui/Stars'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { useUI } from '../../context/UIContext'

const FILTERS = [
  { value: 'pending', label: 'Pending', param: 'false' },
  { value: 'approved', label: 'Approved', param: 'true' },
  { value: 'all', label: 'All', param: undefined },
]

function Th({ children, className }) {
  return (
    <th scope="col" className={classNames('whitespace-nowrap px-4 py-3 font-medium', className)}>
      {children}
    </th>
  )
}

function Td({ children, className }) {
  return <td className={classNames('px-4 py-4', className)}>{children}</td>
}

const excerpt = (value, length = 120) => {
  const text = String(value || '').replace(/\s+/g, ' ').trim()
  return text.length > length ? `${text.slice(0, length)}…` : text
}

/** Admin moderation: approve, unapprove and delete customer reviews. */
export default function Reviews() {
  const queryClient = useQueryClient()
  const { pushToast } = useUI()
  const [filter, setFilter] = useState('pending')
  const [pendingDelete, setPendingDelete] = useState(null)

  const activeFilter = FILTERS.find((item) => item.value === filter) || FILTERS[0]

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-reviews', filter],
    queryFn: async () => {
      const { data: res } = await api.get('/admin/reviews', {
        params: activeFilter.param ? { approved: activeFilter.param } : undefined,
      })
      return res.data || []
    },
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-reviews'] })

  const moderateMutation = useMutation({
    mutationFn: ({ id, isApproved }) => api.patch(`/admin/reviews/${id}`, { isApproved }),
    onSuccess: (_res, variables) => {
      pushToast(variables.isApproved ? 'Review approved.' : 'Review unapproved.', 'success')
      invalidate()
    },
    onError: (err) => pushToast(err.message, 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/reviews/${id}`),
    onSuccess: () => {
      pushToast('Review deleted.', 'success')
      invalidate()
    },
    onError: (err) => pushToast(err.message, 'error'),
    onSettled: () => setPendingDelete(null),
  })

  const reviews = data || []

  return (
    <section className="space-y-5">
      <header>
        <p className="eyebrow">Moderation</p>
        <h1 className="mt-2 font-serif text-3xl text-brown sm:text-4xl">Reviews</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Approve reviews before they appear on product pages, or hide ones that aren’t right.
        </p>
      </header>

      <div className="inline-flex flex-wrap items-center gap-2 border border-line bg-ivory p-1">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={classNames(
              'px-4 py-2 text-[11px] uppercase tracking-luxe transition-colors',
              filter === item.value ? 'bg-brown text-cream' : 'text-brown/70 hover:text-gold-dark',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto border border-line bg-ivory">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner className="h-6 w-6" />
          </div>
        ) : isError ? (
          <EmptyState
            icon={TriangleAlert}
            title="Couldn’t load reviews"
            description={error?.message || 'Something went wrong. Please try again.'}
          />
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No reviews here"
            description={
              filter === 'pending'
                ? 'There are no reviews awaiting moderation. Nice work.'
                : 'No reviews match this filter yet.'
            }
          />
        ) : (
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-luxe text-muted">
                <Th>Product</Th>
                <Th>Reviewer</Th>
                <Th>Rating</Th>
                <Th>Review</Th>
                <Th>Status</Th>
                <Th>Date</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {reviews.map((review) => (
                <tr key={review.id} className="align-top transition-colors hover:bg-sand/40">
                  <Td className="max-w-[180px]">
                    {review.product?.slug ? (
                      <Link
                        to={`/product/${review.product.slug}`}
                        className="font-serif text-base text-brown transition-colors hover:text-gold-dark"
                      >
                        {review.product.name}
                      </Link>
                    ) : (
                      <span className="text-brown/70">—</span>
                    )}
                  </Td>
                  <Td className="whitespace-nowrap text-brown/80">{review.name}</Td>
                  <Td>
                    <Stars value={review.rating} />
                  </Td>
                  <Td className="max-w-[320px]">
                    {review.title && <span className="block font-medium text-brown">{review.title}</span>}
                    <span className="block text-brown/70">{excerpt(review.body)}</span>
                  </Td>
                  <Td>
                    <span
                      className={classNames(
                        'inline-flex items-center border px-2 py-0.5 text-[10px] uppercase tracking-luxe',
                        review.isApproved
                          ? 'border-[#8FA98B]/40 bg-[#8FA98B]/10 text-[#4F6B4A]'
                          : 'border-gold/40 bg-gold/10 text-gold-dark',
                      )}
                    >
                      {review.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </Td>
                  <Td className="whitespace-nowrap text-xs text-muted">{formatDate(review.createdAt)}</Td>
                  <Td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      {review.isApproved ? (
                        <button
                          type="button"
                          onClick={() => moderateMutation.mutate({ id: review.id, isApproved: false })}
                          aria-label={`Unapprove review by ${review.name}`}
                          className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-gold-dark"
                        >
                          <X className="h-4 w-4" strokeWidth={1.6} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => moderateMutation.mutate({ id: review.id, isApproved: true })}
                          aria-label={`Approve review by ${review.name}`}
                          className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-[#4F6B4A]"
                        >
                          <Check className="h-4 w-4" strokeWidth={1.6} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPendingDelete(review)}
                        aria-label={`Delete review by ${review.name}`}
                        className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-[#9A4331]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete review"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => deleteMutation.mutate(pendingDelete.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? <Spinner className="h-4 w-4" /> : 'Delete'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-brown/80">
          Delete the review by <span className="font-medium text-brown">{pendingDelete?.name}</span>? This
          cannot be undone.
        </p>
      </Modal>
    </section>
  )
}
