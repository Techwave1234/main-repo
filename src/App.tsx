import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'

import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { ListingsProvider } from './lib/listings'
import { About } from './pages/About'
import { Admin } from './pages/Admin'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { ListProperty } from './pages/ListProperty'
import { Listings } from './pages/Listings'
import { NotFound } from './pages/NotFound'
import { PropertyDetail } from './pages/PropertyDetail'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 80)
      return () => window.clearTimeout(timer)
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])
  return null
}

function Pages() {
  return (
    <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
      <Routes>
        <Route index element={<Home />} />
        <Route path="buy" element={<Listings mode="buy" />} />
        <Route path="rent" element={<Listings mode="rent" />} />
        <Route path="property/:slug" element={<PropertyDetail />} />
        <Route path="list-property" element={<ListProperty />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <ListingsProvider>
        <ScrollToTop />
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-charcoal px-5 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <div className="flex min-h-svh flex-col">
          <Header />
          <Pages />
          <Footer />
        </div>
      </ListingsProvider>
    </BrowserRouter>
  )
}
