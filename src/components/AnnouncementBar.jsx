import React from 'react'
import { Facebook, Phone, MapPin } from 'lucide-react'
import { SITE } from '../config/site'

export default function AnnouncementBar() {
  return (
    <div
      className="fixed top-0 left-0 right-0 z-[60] min-h-[2.75rem] h-11 flex items-center text-[11px] sm:text-xs text-neutral-900 border-b border-neutral-200/80 bg-[#f0f0f0] dark:bg-[#1a1a1a] dark:text-gray-300 dark:border-[#2a2a2a]"
      role="region"
      aria-label="Annonce"
    >
      <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 flex items-center justify-between gap-2">
        <a
          href={SITE.facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-shrink-0 p-1.5 -m-0.5 text-neutral-800 hover:text-[#1877f2] dark:text-gray-400 dark:hover:text-[#1877f2] transition-colors"
          title="StepTone sur Facebook"
        >
          <Facebook size={26} strokeWidth={1.85} />
        </a>
        <p className="flex-1 text-center px-1 sm:px-2 line-clamp-2 sm:line-clamp-1 sm:truncate font-medium tracking-wide text-neutral-800 dark:text-gray-200 leading-snug">
          {SITE.announcementText}
        </p>
        <div className="flex-shrink-0 flex items-center gap-1.5 sm:gap-3 text-neutral-800 dark:text-gray-300">
          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] sm:text-xs opacity-90">
            <MapPin size={12} className="opacity-70" />
            {SITE.city}
          </span>
          <a href={`tel:${SITE.phoneTel}`} className="inline-flex items-center gap-1 font-medium hover:text-gold-700 dark:hover:text-gold-400">
            <Phone size={12} className="opacity-80" />
            {SITE.phoneDisplay}
          </a>
        </div>
      </div>
    </div>
  )
}
