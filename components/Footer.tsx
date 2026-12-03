import { MapPin } from 'lucide-react'
import Link from 'next/link'
import ConsentPreferencesButton from '@/components/ConsentPreferencesButton'
import { BUSINESS_REGISTRATION_NUMBER, GOOGLE_BUSINESS_PROFILE_URL, SOCIAL_LINKS, SITE_URL } from '@/lib/constants'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/5 py-8 pb-24 md:pb-8 bg-transparent print:hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-sm text-slate-400">
          <div className="font-medium text-white">Fonestack</div>
          <div className="mt-1">Business Registration: <span className="font-mono">{BUSINESS_REGISTRATION_NUMBER}</span></div>
          <div className="mt-1">&copy; {new Date().getFullYear()} Fonestack — <a href={SITE_URL} className="underline">fonestack.com.ng</a></div>
        </div>

        <nav aria-label="Company information" className="flex flex-wrap items-center justify-center gap-4 text-sm text-slate-300">
          <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
          <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy</Link>
          <ConsentPreferencesButton />
          <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
          <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
          <Link href="/diagnose" className="hover:text-white transition-colors">Free Phone Check</Link>
        </nav>

        <nav aria-label="Social and location links" className="flex items-center gap-4">
          <a
            href={GOOGLE_BUSINESS_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-premiumYellow focus-visible:ring-offset-2"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            Find us on Google
          </a>

          {/* Social icons */}
          <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram" className="text-slate-300 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-premiumYellow focus-visible:ring-offset-2 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
              <line x1="17.5" y1="6.5" x2="17.5" y2="6.5"></line>
            </svg>
          </a>

          <a href={SOCIAL_LINKS.snapchat} target="_blank" rel="noopener noreferrer" aria-label="Snapchat" title="Snapchat" className="text-slate-300 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-premiumYellow focus-visible:ring-offset-2 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6" aria-hidden="true">
              <path d="M12 2c-3.866 0-7 3.134-7 7 0 1.477.467 2.845 1.263 3.976C6.56 14.915 6 15.898 6 17c0 1.657 1.343 3 3 3h6c1.657 0 3-1.343 3-3 0-1.102-.56-2.085-1.263-3.024C18.533 11.845 19 10.477 19 9c0-3.866-3.134-7-7-7z" />
            </svg>
          </a>
        </nav>
      </div>
    </footer>
  )
}
