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

export function App() {
  const path = window.location.pathname.replace(/\/+$/, '')
  if (path === '/privacy') return <PrivacyPage />
  if (path === '/admin') return <AdminApp />
  if (path === '/insights') return <InsightsPage />
  if (path.startsWith('/insights/')) return <ArticlePage slug={path.slice('/insights/'.length)} />
  return <HomePage />
}
