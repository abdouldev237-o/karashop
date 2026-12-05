import { BookOpen,  Mail, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Facebook,
  Instagram,
} from './icons/BrandIcons'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-gray-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
              <BookOpen size={21} />
            </span>

            <span className="text-2xl font-black tracking-tight text-gray-950">
              kara<span className="text-primary">Shop</span>
            </span>
          </Link>

          <p className="mt-4 max-w-md text-sm leading-7 text-gray-500">
            Découvrez et partagez des connaissances au format PDF.
            Livres, formations, recettes, modèles professionnels et
            ressources numériques créés par des vendeurs.
          </p>

          <div className="mt-5 flex items-center gap-3">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-orange-200 hover:text-primary"
            >
              <Facebook size={18} />
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-orange-200 hover:text-primary"
            >
              <Instagram size={18} />
            </a>

            <a
              href="https://wa.me/"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-orange-200 hover:text-primary"
            >
              <MessageCircle size={18} />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-gray-900">
            Découvrir
          </h3>

          <div className="mt-4 space-y-3">
            <Link to="/" className="block text-sm text-gray-500 hover:text-primary">
              Accueil
            </Link>

            <Link to="/#categories" className="block text-sm text-gray-500 hover:text-primary">
              Catégories
            </Link>

            <Link to="/register" className="block text-sm text-gray-500 hover:text-primary">
              Devenir vendeur
            </Link>

            <Link to="/orders" className="block text-sm text-gray-500 hover:text-primary">
              Mes commandes
            </Link>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-gray-900">
            KaraShop
          </h3>

          <div className="mt-4 space-y-3">
            <a href="mailto:contact@karashop.cm" className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary">
              <Mail size={15} />
              Nous contacter
            </a>

            <p className="text-sm leading-6 text-gray-500">
              Une plateforme de ressources numériques pour les lecteurs,
              apprenants et créateurs.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-gray-400 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} KaraShop. Tous droits réservés.</p>
          <p>Fait pour les créateurs et les lecteurs.</p>
        </div>
      </div>
    </footer>
  )
}