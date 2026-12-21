import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { sanitizeImageUrl } from '../../utils/urlSanitizer'

const DEFAULT_MINISTRY_IMG =
  'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&fm=webp&q=80&w=1000'

const MinistryCard = ({ title, description, image, slug }) => {
  const safeImage = sanitizeImageUrl(image, DEFAULT_MINISTRY_IMG)

  return (
    <Link
      to={`/ministerios/${slug}`}
      className="group bg-surface rounded-2xl border border-ink/10 overflow-hidden shadow-sm hover:shadow-md hover:border-ink/25 transition-all flex flex-col text-ink no-underline"
    >
      <div className="aspect-[16/10] overflow-hidden bg-surface-muted">
        <img
          src={safeImage}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2 text-ink group-hover:text-accent transition-colors">
            {title}
          </h3>
          <p className="text-ink-muted text-sm sm:text-base leading-relaxed">{description}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
          Saber más <ArrowRight size={15} strokeWidth={2} className="group-hover:translate-x-1 transition-transform" />
        </span>
      </div>
    </Link>
  )
}

export default MinistryCard
