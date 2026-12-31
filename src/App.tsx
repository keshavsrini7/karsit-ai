import { useState } from 'react'

import { About } from './sections/About'
import { AdminApp } from './admin/AdminApp'
import { ArticlePage } from './sections/ArticlePage'
import { InsightsPage } from './sections/InsightsPage'
import { Capabilities } from './sections/Capabilities'
import { ClaritySprint } from './sections/ClaritySprint'
import { Cta } from './sections/Cta'
import { Faq } from './sections/Faq'
import { Footer } from './sections/Footer'
import { Hero } from './sections/Hero'
import { Industries } from './sections/Industries'
import { Nav } from './sections/Nav'
import { PrivacyPage } from './sections/PrivacyPage'
import { Process } from './sections/Process'
import { Services } from './sections/Services'
import { VisionMission } from './sections/VisionMission'
import { WhyUs } from './sections/WhyUs'
import type { ContactRequest } from './content'

type RequestWithId = ContactRequest & { id: number }

function HomePage() {
  const [request, setRequest] = useState<RequestWithId | null>(null)

  // Any "Discuss Your Challenge" button can prefill the contact form and scroll to it.
  function openContact(details: ContactRequest) {
    setRequest({ ...details, id: Date.now() })
    window.setTimeout(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      document.getElementById('contact')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }, 80)
  }

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[10px] focus:bg-accent focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-white"
      >
        Skip to content
      </a>

      <Nav />

      <main id="main">
        <Hero />
        <About />
        <VisionMission />
        <Services onContact={openContact} />
        <ClaritySprint onContact={openContact} />
        <Capabilities onContact={openContact} />
        <WhyUs />
        <Industries onContact={openContact} />
        <Process />
        <Faq />
        <Cta request={request} />
      </main>

      <Footer />
    </>
  )
}

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <main id="main" className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="max-w-md text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">404</p>
          <h1 className="mt-3 text-[32px] font-semibold tracking-[-0.03em] text-fg">Page not found.</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            This page may have been moved or does not exist. Use the links below to continue.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-control bg-accent px-5 text-[14px] font-semibold text-white transition-colors hover:bg-accent/90"
            >
              Go to homepage
            </a>
            <a
              href="/insights"
              className="inline-flex h-11 items-center justify-center rounded-control border border-line bg-surface px-5 text-[14px] font-semibold text-fg transition-colors hover:bg-surface-2"
            >
              Read Insights
            </a>
          </div>
          <p className="mt-5 text-[13px] text-faint">
            Need help? Email <a href="mailto:sales@karsitai.com" className="font-medium text-accent hover:text-fg">sales@karsitai.com</a>
          </p>
        </div>
      </main>
    </div>
  )
}

export function App() {
  const path = window.location.pathname.replace(/\/+$/, '')
  if (path === '/privacy') return <PrivacyPage />
  if (path === '/admin') return <AdminApp />
  if (path === '/insights') return <InsightsPage />
  if (path.startsWith('/insights/')) return <ArticlePage slug={path.slice('/insights/'.length)} />
  if (path === '') return <HomePage />
  return <NotFoundPage />
}
