import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Mail, MailOpen, Trash2, TriangleAlert } from 'lucide-react'

import api from '../../lib/api'
import { classNames, formatDateTime } from '../../lib/format'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { useUI } from '../../context/UIContext'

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

const excerpt = (value, length = 90) => {
  const text = String(value || '').replace(/\s+/g, ' ').trim()
  return text.length > length ? `${text.slice(0, length)}…` : text
}

/** Admin inbox for messages submitted through the contact form. */
export default function Messages() {
  const queryClient = useQueryClient()
  const { pushToast } = useUI()
  const [selected, setSelected] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-messages'],
    queryFn: async () => {
      const { data: res } = await api.get('/admin/messages')
      return res.data || []
    },
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-messages'] })

  const readMutation = useMutation({
    mutationFn: ({ id, isRead }) => api.patch(`/admin/messages/${id}`, { isRead }),
    onSuccess: invalidate,
    onError: (err) => pushToast(err.message, 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/messages/${id}`),
    onSuccess: () => {
      pushToast('Message deleted.', 'success')
      invalidate()
    },
    onError: (err) => pushToast(err.message, 'error'),
    onSettled: () => setPendingDelete(null),
  })

  const messages = data || []
  const unread = messages.filter((message) => !message.isRead).length

  const openMessage = (message) => {
    setSelected(message)
    if (!message.isRead) readMutation.mutate({ id: message.id, isRead: true })
  }

  const toggleRead = (message) => readMutation.mutate({ id: message.id, isRead: !message.isRead })

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Inbox</p>
          <h1 className="mt-2 font-serif text-3xl text-brown sm:text-4xl">Messages</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Enquiries submitted through the storefront contact form.
          </p>
        </div>
        <span
          className={classNames(
            'inline-flex w-fit items-center gap-2 border px-3 py-2 text-[11px] uppercase tracking-luxe',
            unread > 0 ? 'border-gold/40 bg-gold/10 text-gold-dark' : 'border-line bg-ivory text-muted',
          )}
        >
          <Mail className="h-3.5 w-3.5" strokeWidth={1.6} />
          {unread} unread
        </span>
      </header>

      <div className="overflow-x-auto border border-line bg-ivory">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner className="h-6 w-6" />
          </div>
        ) : isError ? (
          <EmptyState
            icon={TriangleAlert}
            title="Couldn’t load messages"
            description={error?.message || 'Something went wrong. Please try again.'}
          />
        ) : messages.length === 0 ? (
          <EmptyState
            icon={Mail}
            title="No messages yet"
            description="When customers get in touch through the contact form, their messages will appear here."
          />
        ) : (
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-luxe text-muted">
                <Th>From</Th>
                <Th>Subject</Th>
                <Th>Message</Th>
                <Th>Received</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {messages.map((message) => (
                <tr
                  key={message.id}
                  className={classNames(
                    'align-top transition-colors hover:bg-sand/40',
                    !message.isRead && 'bg-gold-tint/40',
                  )}
                >
                  <Td>
                    <div className="flex items-center gap-2">
                      {!message.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-gold" aria-label="Unread" />}
                      <div className="min-w-0">
                        <span className={classNames('block', message.isRead ? 'text-brown' : 'font-medium text-brown')}>
                          {message.name}
                        </span>
                        <a href={`mailto:${message.email}`} className="text-xs text-muted hover:text-gold-dark">
                          {message.email}
                        </a>
                        {message.phone && <p className="text-xs text-muted">{message.phone}</p>}
                      </div>
                    </div>
                  </Td>
                  <Td className="max-w-[180px] text-brown/80">{message.subject || '—'}</Td>
                  <Td className="max-w-[280px] text-brown/70">{excerpt(message.message)}</Td>
                  <Td className="whitespace-nowrap text-xs text-muted">{formatDateTime(message.createdAt)}</Td>
                  <Td>
                    <span
                      className={classNames(
                        'inline-flex items-center border px-2 py-0.5 text-[10px] uppercase tracking-luxe',
                        message.isRead
                          ? 'border-line bg-sand text-brown/70'
                          : 'border-gold/40 bg-gold/10 text-gold-dark',
                      )}
                    >
                      {message.isRead ? 'Read' : 'Unread'}
                    </span>
                  </Td>
                  <Td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openMessage(message)}
                        aria-label={`Open message from ${message.name}`}
                        className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-gold-dark"
                      >
                        <MailOpen className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleRead(message)}
                        aria-label={message.isRead ? `Mark message from ${message.name} unread` : `Mark message from ${message.name} read`}
                        className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-gold-dark"
                      >
                        <Check className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(message)}
                        aria-label={`Delete message from ${message.name}`}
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
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject || 'Message'}
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                toggleRead(selected)
                setSelected((current) => (current ? { ...current, isRead: !current.isRead } : current))
              }}
            >
              {selected?.isRead ? 'Mark as unread' : 'Mark as read'}
            </Button>
            <a href={`mailto:${selected?.email}`} className="btn btn-primary">
              Reply by email
            </a>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <p>
                <span className="text-[11px] uppercase tracking-luxe text-muted">From</span>
                <br />
                <span className="text-brown">{selected.name}</span>
              </p>
              <p>
                <span className="text-[11px] uppercase tracking-luxe text-muted">Received</span>
                <br />
                <span className="text-brown">{formatDateTime(selected.createdAt)}</span>
              </p>
              <p>
                <span className="text-[11px] uppercase tracking-luxe text-muted">Email</span>
                <br />
                <a href={`mailto:${selected.email}`} className="text-gold-dark hover:underline">
                  {selected.email}
                </a>
              </p>
              <p>
                <span className="text-[11px] uppercase tracking-luxe text-muted">Phone</span>
                <br />
                <span className="text-brown">{selected.phone || '—'}</span>
              </p>
            </div>
            <div className="border-t border-line pt-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-brown/90">{selected.message}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete message"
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
          Delete the message from <span className="font-medium text-brown">{pendingDelete?.name}</span>? This
          cannot be undone.
        </p>
      </Modal>
    </section>
  )
}
