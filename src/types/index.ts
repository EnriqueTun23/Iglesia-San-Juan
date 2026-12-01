/* ==========================================================================
   Modelos de datos del sitio
   Todos los shapes que se llenan desde los archivos JSON editables en
   /public/data. Si agregas un campo aquí, agrégalo también al JSON.
   ========================================================================== */

export interface NavLink {
  label: string
  to: string
  icon?: string
  description?: string
  /** Submenu desplegable (solo el primer nivel se renderiza). */
  children?: NavLink[]
}

export interface SocialLink {
  label: string
  href: string
  icon: string
}

export interface Address {
  street: string
  city: string
  state: string
  postalCode?: string
  country?: string
  mapUrl?: string
}

export interface ContactInfo {
  phone: string
  phoneDisplay?: string
  whatsapp?: string
  email: string
  address: Address
}

export interface OfficeHoursEntry {
  label: string
  hours: string[]
  note?: string
}

export interface MassSchedule {
  id: string
  label: string
  days: string
  time: string
  note?: string
}

export interface SiteConfig {
  name: string
  shortName: string
  tagline: string
  location: string
  logo: { mark: string; wordmark: string }
  nav: NavLink[]
  footerNav: { title: string; links: NavLink[] }[]
  contact: ContactInfo
  officeHours: OfficeHoursEntry[]
  masses: MassSchedule[]
  social: SocialLink[]
  copyright: string
  footerNote: string
  emergencyNote?: string
}

/* -------------------------------------------------------- Tema litúrgico - */

export type LiturgicalThemeId = 'verde' | 'morado' | 'blanco'

/** Escala cromática usada por las utilidades `brand-*` de Tailwind. */
export interface LiturgicalThemeColors {
  50: string
  100: string
  200: string
  300: string
  400: string
  500: string
  600: string
  700: string
  800: string
  900: string
  950: string
}

export interface LiturgicalTheme {
  label: string
  description: string
  liturgicalTimes: string[]
  colors: LiturgicalThemeColors
}

/** Archivo editable `/public/data/theme.json`. */
export interface LiturgicalThemeConfig {
  activeTheme: LiturgicalThemeId
  themes: Record<LiturgicalThemeId, LiturgicalTheme>
}

/* ---------------------------------------------------------------- Home --- */

export interface HeroSlide {
  id: string
  eyebrow: string
  title: string
  /** Segunda linea del titulo, en cursiva dorada. */
  titleAccent?: string
  quote: string
  cta: { label: string; to: string }
  image: string
  imageAlt: string
  /** Credito de la fotografia (licencia Creative Commons). */
  credit?: string
}

export interface QuickAccessItem {
  id: string
  label: string
  to: string
  icon: string
  description?: string
}

export interface CommunitySection {
  id: string
  eyebrow: string
  title: string
  body: string
  image: string
  imageAlt: string
  cta: { label: string; to: string }
  stats?: { value: string; label: string }[]
}

export interface FeatureCard {
  id: string
  title: string
  description: string
  to: string
  icon: string
  tag?: string
}

export interface MagazinePromo {
  eyebrow: string
  title: string
  edition: string
  description: string
  image: string
  imageAlt: string
  cta: { label: string; to: string }
  secondaryCta?: { label: string; href: string }
}

export interface ReflectionPromo {
  id: string
  label: string
  title: string
  quote: string
}

export interface CtaBanner {
  id: string
  title: string
  body: string
  cta: { label: string; to: string }
}

export interface HomeConfig {
  hero: HeroSlide[]
  quickAccess: QuickAccessItem[]
  community: CommunitySection
  schedule: { eyebrow: string; title: string; body: string; cta: { label: string; to: string } }
  highlights: FeatureCard[]
  magazine: MagazinePromo
  parishLife: { eyebrow: string; title: string; body: string; items: FeatureCard[] }
  reflection: ReflectionPromo
  cta: CtaBanner
}

/* --------------------------------------------------------------- Noticias - */

export type NewsCategoryId =
  | 'aviso'
  | 'evento'
  | 'formacion'
  | 'jovenes'
  | 'pastoral'
  | 'comunidad'

export type NewsBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'quote'; text: string; author?: string }
  | { type: 'list'; style?: 'bullet' | 'number'; items: string[] }
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'callout'; title?: string; text: string }
  | { type: 'divider' }

export interface NewsItem {
  id: string
  slug: string
  title: string
  excerpt: string
  category: NewsCategoryId
  date: string
  author?: string
  image?: string
  imageAlt?: string
  featured?: boolean
  tags?: string[]
  body: NewsBlock[]
}

export interface NewsCategory {
  id: NewsCategoryId
  label: string
  description?: string
}

export interface NewsIndex {
  categories: NewsCategory[]
  items: NewsItem[]
}

/* --------------------------------------------------------------- Calendario */

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly'

export interface Recurrence {
  frequency: RecurrenceFrequency
  interval?: number
  weekdays?: number[]
  dayOfMonth?: number
  until?: string
  count?: number
}

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  start: string
  end?: string
  allDay?: boolean
  category: string
  location?: string
  recurrence?: Recurrence
}

export interface EventCategory {
  id: string
  label: string
  color: string
}

export interface CalendarIndex {
  categories: EventCategory[]
  events: CalendarEvent[]
}

/* --------------------------------------------------------- Vida parroquial */

export interface Sacramento {
  id: string
  slug: string
  name: string
  tagline?: string
  icon: string
  description: string
  audience: string
  requirements: string[]
  documents: string[]
  steps: { title: string; description: string }[]
  duration?: string
  fee?: string
  contact?: string
  image?: string
}

export interface Group {
  id: string
  slug: string
  name: string
  category: string
  icon: string
  description: string
  audience: string
  schedule: string
  place: string
  coordinator?: string
  contact?: string
  image?: string
}

export interface Resource {
  id: string
  title: string
  type: 'pdf' | 'video' | 'link' | 'audio'
  description: string
  url: string
  meta?: string
  category?: string
}

export interface GalleryItem {
  id: string
  src: string
  alt: string
  caption: string
  date?: string
  category?: string
}

export interface SupportMethod {
  id: string
  title: string
  description: string
  icon: string
  details: { label: string; value: string }[]
}

export interface SupportPage {
  eyebrow: string
  title: string
  body: string
  methods: SupportMethod[]
  transparency: { id: string; title: string; description: string }[]
  faq: { id: string; question: string; answer: string }[]
  contact: { label: string; value: string; href?: string }[]
}
