import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

import PageHeader from '../components/layout/PageHeader'
import Button from '../components/ui/Button'
import { useContent } from '../context/ContentContext'
import { classNames } from '../lib/format'

const NAV_SECTIONS = [
  { id: 'faq', label: 'FAQ' },
  { id: 'shipping', label: 'Shipping' },
  { id: 'exchange', label: 'Exchange' },
  { id: 'returns', label: 'Returns' },
  { id: 'payment', label: 'Payment' },
  { id: 'size-guide', label: 'Size Guide' },
]

const POLICY_SECTIONS = [
  { id: 'shipping', label: 'Shipping', key: 'shipping' },
  { id: 'exchange', label: 'Exchange', key: 'exchange' },
  { id: 'returns', label: 'Returns & Refunds', key: 'returns' },
  { id: 'payment', label: 'Payment', key: 'payment' },
  { id: 'size-guide', label: 'Size Guide', key: 'sizeGuide' },
]

function FaqItem({ item, index, open, onToggle }) {
  const buttonId = `faq-question-${index}`
  const panelId = `faq-answer-${index}`
  return (
    <div className="border-b border-line/70">
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 py-5 text-left"
        >
          <span className="font-serif text-lg leading-snug text-brown sm:text-xl">
            {item.question}
          </span>
          <ChevronDown
            className={classNames(
              'h-4 w-4 shrink-0 text-gold-dark transition-transform duration-300 ease-luxe',
              open && 'rotate-180',
            )}
            strokeWidth={1.5}
          />
        </button>
      </h3>
      {open && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          className="animate-fade-in whitespace-pre-line pb-6 pr-8 text-sm leading-relaxed text-brown/70"
        >
          {item.answer}
        </div>
      )}
    </div>
  )
}

export default function Faq() {
  const { content } = useContent()
  const faq = Array.isArray(content.faq) ? content.faq : []
  const policies = content.policies || {}
  const [openIndex, setOpenIndex] = useState(0)

  const toggle = (index) => setOpenIndex((current) => (current === index ? -1 : index))

  return (
    <>
      <PageHeader
        eyebrow="Help & information"
        title="FAQ & Shipping Policy"
        description="Everything you need to know about ordering, delivery, exchanges and caring for your pieces."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'FAQ & Shipping Policy' }]}
      />

      <nav
        aria-label="On this page"
        className="sticky top-[73px] z-40 border-b border-line/70 bg-cream/95 backdrop-blur lg:top-[123px]"
      >
        <div className="container-shell no-scrollbar flex items-center gap-6 overflow-x-auto py-3">
          {NAV_SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="whitespace-nowrap text-[11px] uppercase tracking-luxe text-brown/70 transition-colors hover:text-gold-dark"
            >
              {section.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="container-shell py-16 sm:py-20">
        {faq.length > 0 && (
          <section id="faq" className="scroll-mt-32 lg:scroll-mt-44">
            <h2 className="font-serif text-3xl text-brown sm:text-4xl">Frequently asked questions</h2>
            <div className="mt-8 border-t border-line/70">
              {faq.map((item, index) => (
                <FaqItem
                  key={`${index}-${item.question}`}
                  item={item}
                  index={index}
                  open={openIndex === index}
                  onToggle={() => toggle(index)}
                />
              ))}
            </div>
          </section>
        )}

        {POLICY_SECTIONS.map(({ id, label, key }) => {
          const body = policies[key]
          if (!body) return null
          return (
            <section
              key={id}
              id={id}
              className="mt-16 scroll-mt-32 border-t border-line/70 pt-12 lg:scroll-mt-44"
            >
              <h2 className="font-serif text-2xl text-brown sm:text-3xl">{label}</h2>
              <p className="mt-5 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-brown/70">
                {body}
              </p>
            </section>
          )
        })}

        <section className="mt-16 border border-line/70 bg-sand/60 px-6 py-12 text-center sm:px-10">
          <p className="eyebrow">Still need help?</p>
          <h2 className="mt-4 font-serif text-2xl text-brown sm:text-3xl">We are happy to assist</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted">
            Our client services team is on hand for anything else you would like to know.
          </p>
          <div className="mt-7 flex justify-center">
            <Button to="/contact" variant="gold">
              Contact client services
            </Button>
          </div>
        </section>
      </div>
    </>
  )
}
