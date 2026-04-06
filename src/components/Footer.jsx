import React from 'react'
import { Link } from 'react-router-dom'
import { Instagram, Facebook, Phone, Mail, MapPin } from 'lucide-react'
import { SITE } from '../config/site'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-neutral-200 mt-24 dark:bg-[#080808] dark:border-[#1a1a1a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-1">
            <img src="/logo.png" alt="StepTone" className="h-14 w-auto max-w-[200px] object-contain object-left mb-5 dark:invert" />
            <p className="text-neutral-600 dark:text-gray-500 text-sm leading-relaxed">
              StepTone — Chaussures de Luxe. Une marque tunisienne d'excellence, alliant style, confort et qualité premium.
            </p>
            <div className="flex gap-3 mt-5">
              <a href="#" className="w-9 h-9 border border-neutral-300 flex items-center justify-center text-neutral-600 hover:text-gold-600 hover:border-gold-500 transition-colors dark:border-[#2a2a2a] dark:text-gray-500 dark:hover:text-gold-400">
                <Instagram size={16} />
              </a>
              <a
                href={SITE.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 border border-neutral-300 flex items-center justify-center text-neutral-600 hover:text-gold-600 hover:border-gold-500 transition-colors dark:border-[#2a2a2a] dark:text-gray-500 dark:hover:text-gold-400"
                title="Facebook StepTone"
              >
                <Facebook size={16} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase font-semibold text-gold-600 dark:text-gold-500 mb-5">Collections</h4>
            <ul className="space-y-3">
              {[
                { label: 'Claquettes Femme', to: '/shop/chaussures/claquettes-femme' },
                { label: 'Claquettes Homme', to: '/shop/chaussures/claquettes-homme' },
                { label: 'Chaussures Femme', to: '/shop/chaussures/chaussures-femme' },
                { label: 'Chaussures Homme', to: '/shop/chaussures/chaussures-homme' },
                { label: 'Hoodies', to: '/shop/vetements/hoodies' },
                { label: 'Pulls & Sweats', to: '/shop/vetements/pulls' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-neutral-600 hover:text-gold-600 dark:text-gray-500 dark:hover:text-gold-400 text-sm transition-colors tracking-wide"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase font-semibold text-gold-600 dark:text-gold-500 mb-5">Informations</h4>
            <ul className="space-y-3">
              {['À propos de StepTone', 'Guide des tailles', 'Livraison & Retours', 'FAQ', 'Politique de confidentialité', 'Conditions générales'].map(item => (
                <li key={item}>
                  <a href="#" className="text-neutral-600 hover:text-gold-600 dark:text-gray-500 dark:hover:text-gold-400 text-sm transition-colors tracking-wide">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase font-semibold text-gold-600 dark:text-gold-500 mb-5">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Phone size={14} className="text-gold-600 dark:text-gold-500 mt-0.5 flex-shrink-0" />
                <div>
                  <a href={`tel:${SITE.phoneTel}`} className="text-neutral-700 dark:text-gray-400 text-sm hover:text-gold-600 dark:hover:text-gold-400">
                    +216 {SITE.phoneDisplay}
                  </a>
                  <p className="text-neutral-500 dark:text-gray-600 text-xs mt-0.5">Lun - Sam, 9h - 19h</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail size={14} className="text-gold-600 dark:text-gold-500 mt-0.5 flex-shrink-0" />
                <p className="text-neutral-700 dark:text-gray-400 text-sm">contact@steptone.tn</p>
              </li>
              <li className="flex items-start gap-3">
                <MapPin size={14} className="text-gold-600 dark:text-gold-500 mt-0.5 flex-shrink-0" />
                <p className="text-neutral-700 dark:text-gray-400 text-sm">{SITE.city}</p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
