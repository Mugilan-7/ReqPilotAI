'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const faqs = [
  {
    question: 'What is ReqPilot AI?',
    answer:
      'ReqPilot AI is an intelligent requirements management platform that uses AI to help teams generate, manage, and validate product requirements. It transforms natural language descriptions into comprehensive specifications, user stories, and acceptance criteria in seconds.',
  },
  {
    question: 'How accurate is the AI-generated content?',
    answer:
      'Our AI models are specifically trained on millions of high-quality software requirements. While the initial generation is highly accurate, we recommend reviewing the output. The AI learns from your edits to improve over time.',
  },
  {
    question: 'Can I export requirements to other tools?',
    answer:
      'Yes. ReqPilot AI integrates with Jira, Linear, Notion, GitHub, and more. You can export requirements in PDF, Markdown, and JSON formats. Our API also supports custom integrations.',
  },
  {
    question: 'Is my data secure?',
    answer:
      'Absolutely. We use enterprise-grade encryption at rest and in transit. Your requirements data is processed in isolated environments and never used to train public AI models.',
  },
  {
    question: 'What kind of support is available?',
    answer:
      'We offer community support via Discord for all users. Documentation and guides are available in our docs. For priority support, reach out to our team directly.',
  },
]

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section id="faq" className="relative z-10 py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12 text-center sm:mb-16"
        >
          <h2 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Frequently asked{' '}
            <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              questions
            </span>
          </h2>
          <p className="text-muted-foreground/70 mx-auto mt-4 max-w-2xl text-lg sm:mt-6 sm:text-xl">
            Everything you need to know about ReqPilot AI.
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                'rounded-2xl border transition-all duration-300',
                openIndex === i
                  ? 'border-primary/30 bg-card shadow-md'
                  : 'border-border/50 bg-card/50 hover:bg-card/80 shadow-sm',
              )}
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="flex w-full items-center justify-between p-5 text-left sm:p-6"
                aria-expanded={openIndex === i}
              >
                <span className="pr-4 text-sm font-medium tracking-tight sm:text-base">
                  {faq.question}
                </span>
                <ChevronDown
                  className={cn(
                    'text-muted-foreground/60 h-5 w-5 shrink-0 transition-transform duration-300',
                    openIndex === i && 'rotate-180',
                  )}
                />
              </button>
              <AnimatePresence initial={false}>
                {openIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="text-muted-foreground/80 border-border/30 border-t px-5 pt-4 pb-5 text-sm leading-relaxed sm:px-6 sm:pb-6">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
