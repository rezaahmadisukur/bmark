'use client';

import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode
} from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Folder,
  Globe,
  Heart,
  HelpCircle,
  Layers,
  Library,
  Mail,
  Menu,
  MoonStar,
  Plus,
  Quote,
  Search,
  Send,
  Sparkles,
  Star,
  Sun,
  Tag,
  Users,
  X,
  Zap,
  type LucideIcon
} from 'lucide-react';
import { Button } from '~/components/ui/button';
import { useTheme } from '~/context/theme-provider';
import { cn } from '~/lib/utils';

/* --------------------------------------------------------------------- */
/*   HATCH STYLE: krem + border hitam 1px, tanpa shadow, mint = aksi      */
/* --------------------------------------------------------------------- */

const container = 'mx-auto w-full max-w-[1200px] px-4 sm:px-6';
const cardBase = 'rounded-cards border border-foreground bg-card';
/* pastel dekoratif (mint khusus tombol & swash) */
const pastel = ['bg-sky-pop', 'bg-peach-pop', 'bg-bubblegum'];
const confettiColors = ['bg-bubblegum', 'bg-sky-pop', 'bg-peach-pop', 'bg-primary'];

/* --------------------------------------------------------------------- */
/*                                  DATA                                  */
/* --------------------------------------------------------------------- */

const features: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Folder,
    title: 'Organize Bookmarks',
    description:
      'Kelola ribuan bookmark dengan mudah. Gunakan koleksi, tag, dan filter untuk menemukan kembali apa yang Anda simpan.'
  },
  {
    icon: Zap,
    title: 'Fast & Lightweight',
    description:
      'Dirancang untuk kecepatan. Tanpa bloatware, tanpa iklan mengganggu — hanya alat yang Anda butuhkan.'
  },
  {
    icon: Layers,
    title: 'Smart Collections',
    description:
      'Kelompokkan bookmark berdasarkan proyek, topik, atau kategori. Album koleksi yang elegan dan mudah diatur.'
  },
  {
    icon: Library,
    title: 'Bookmark Manager',
    description:
      'Temukan kembali apa yang tersimpan. Cari, filter, dan jelajahi bookmark Anda dengan antarmuka yang intuitif.'
  },
  {
    icon: Globe,
    title: 'Real-time Metadata',
    description:
      'Auto-fetch title, deskripsi, favicon, dan gambar dari URL yang Anda simpan — semua otomatis.'
  },
  {
    icon: MoonStar,
    title: 'Dark Mode Ready',
    description:
      'Tampilkan bookmark Anda dengan tema yang Anda sukai. Mendukung mode gelap dan terang dengan mulus.'
  }
];

const stats: {
  icon: LucideIcon;
  value: number;
  suffix?: string;
  label: string;
}[] = [
  { icon: Users, value: 10000, suffix: '+', label: 'Pengguna Aktif' },
  { icon: Library, value: 1000000, suffix: '+', label: 'Bookmark Tersimpan' },
  { icon: Globe, value: 50, suffix: '+', label: 'Negara' }
];

/** Link navigasi in-page untuk scrollspy */
const navLinks: { href: string; label: string; id: string }[] = [
  { href: '/#features', label: 'Fitur', id: 'features' },
  { href: '/#testimonials', label: 'Testimoni', id: 'testimonials' },
  { href: '/#faq', label: 'FAQ', id: 'faq' }
];

const mockBookmarks = [
  {
    letter: 'D',
    title: 'Dokumen API — Project Alpha',
    url: 'docs.projectalpha.io/api/v2',
    tags: ['Project', 'Work']
  },
  {
    letter: 'G',
    title: 'GitHub — tailwindcss',
    url: 'github.com/tailwindlabs/tailwindcss',
    tags: ['Dev', 'CSS']
  },
  {
    letter: 'A',
    title: 'Artikel — Motion Design 101',
    url: 'motion.dev/articles/motion-101',
    tags: ['Design']
  },
  {
    letter: 'N',
    title: 'Notion — Roadmap Q4',
    url: 'notion.so/bmark/roadmap-q4',
    tags: ['Planning']
  }
];

const marqueeItems = [
  'Koleksi pintar',
  'Tag fleksibel',
  'Pencarian instan',
  'Metadata otomatis',
  'Import 1 klik',
  'Mode gelap',
  'Responsif penuh'
];

const testimonials: {
  initial: string;
  name: string;
  role: string;
  quote: string;
}[] = [
  {
    initial: 'R',
    name: 'Rangga Aditya',
    role: 'Product Designer',
    quote:
      'B-Mark benar-benar mengubah cara saya menyimpan referensi desain. Pencarian cepat dan tag-nya sangat membantu.'
  },
  {
    initial: 'S',
    name: 'Siti Nurhaliza',
    role: 'Frontend Engineer',
    quote:
      'Metadata otomatisnya keren banget. Nggak perlu lagi copy-paste judul & favicon secara manual.'
  },
  {
    initial: 'D',
    name: 'Dimas Prakoso',
    role: 'Founder, Startup',
    quote:
      'Tim saya pakai B-Mark untuk kumpulin riset kompetitor. Koleksinya rapi dan enak dilihat setiap hari.'
  }
];

const faqs: { question: string; answer: string }[] = [
  {
    question: 'Apakah B-Mark gratis digunakan?',
    answer:
      'Ya! B-Mark memiliki paket gratis dengan fitur inti lengkap. Anda bisa upgrade kapan saja jika membutuhkan kapasitas lebih besar.'
  },
  {
    question: 'Bagaimana cara memindahkan bookmark dari browser saya?',
    answer:
      'Anda dapat mengimpor file HTML bookmark dari Chrome, Firefox, atau Safari secara langsung melalui menu Import di dashboard.'
  },
  {
    question: 'Apakah data saya aman?',
    answer:
      'Tentu. Semua data dienkripsi saat transit maupun saat disimpan, dan kami tidak pernah membagikan data Anda ke pihak ketiga.'
  },
  {
    question: 'Apakah tersedia aplikasi mobile?',
    answer:
      'Saat ini B-Mark berbasis web dan sudah responsif penuh di perangkat mobile. Aplikasi native sedang berada di roadmap kami.'
  }
];

/* --------------------------------------------------------------------- */
/*                               ANIMATIONS                               */
/* --------------------------------------------------------------------- */

const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } }
};

const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  }
};

/* --------------------------------------------------------------------- */
/*                                 HOOKS                                  */
/* --------------------------------------------------------------------- */

const emptySubscribe = () => () => {};

const getSystemDark = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches;

const subscribeSystemDark = (onStoreChange: () => void) => {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', onStoreChange);
  return () => mediaQuery.removeEventListener('change', onStoreChange);
};

/** false saat SSR & first paint, mencegah hydration mismatch */
function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function useSystemDark() {
  return useSyncExternalStore(subscribeSystemDark, getSystemDark, () => false);
}

/** Scrollspy: melacak section yang sedang aktif di viewport */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string>('');

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

/* --------------------------------------------------------------------- */
/*                       DEKORASI: SWASH, CONFETTI, MASKOT                */
/* --------------------------------------------------------------------- */

/** Highlight mint ala coretan tangan di belakang kata kunci */
function Swash({ children }: { children: ReactNode }) {
  return (
    <span className='relative inline-block whitespace-nowrap px-2'>
      <span
        aria-hidden
        className='absolute -inset-x-1 bottom-[-2%] top-[24%] z-0 -rotate-2'
      >
        <motion.svg
          viewBox='0 0 200 60'
          preserveAspectRatio='none'
          className='size-full fill-primary'
          style={{ transformOrigin: 'left center' }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <path d='M6 30 C 8 10, 60 4, 110 6 S 192 10, 196 30 S 150 56, 96 54 S 4 50, 6 30 Z' />
        </motion.svg>
      </span>
      <span className='relative z-10 text-primary-foreground'>{children}</span>
    </span>
  );
}

type Dot = { x: string; y: string; s: number; c: number };

function ConfettiDots({ dots }: { dots: Dot[] }) {
  return (
    <>
      {dots.map((d, i) => (
        <motion.span
          key={i}
          aria-hidden
          className={cn('absolute rounded-full', confettiColors[d.c])}
          style={{ left: d.x, top: d.y, width: d.s, height: d.s }}
          animate={{ y: [0, -8, 0] }}
          transition={{
            duration: 3 + (i % 3),
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.3
          }}
        />
      ))}
    </>
  );
}

const sectionDots: Dot[][] = [
  [
    { x: '-6%', y: '12%', s: 10, c: 0 },
    { x: '104%', y: '30%', s: 8, c: 1 },
    { x: '98%', y: '82%', s: 12, c: 2 },
    { x: '-2%', y: '72%', s: 8, c: 3 }
  ],
  [
    { x: '2%', y: '8%', s: 8, c: 1 },
    { x: '100%', y: '14%', s: 12, c: 3 },
    { x: '-5%', y: '60%', s: 12, c: 2 },
    { x: '103%', y: '70%', s: 8, c: 0 }
  ]
];

/** Maskot: balon bicara biru dengan headphone pink */
function Mascot({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox='0 0 120 120'
      aria-hidden
      className={className}
      animate={{ y: [0, -6, 0], rotate: [-2, 2, -2] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={{ scale: 1.12 }}
    >
      <path d='M40 85 L30 108 L65 95 Z' strokeWidth='3' strokeLinejoin='round' className='fill-sky-pop stroke-ink-black' />
      <circle cx='60' cy='58' r='36' strokeWidth='3' className='fill-sky-pop stroke-ink-black' />
      <path d='M41 87 L33 104 L60 94 Z' className='fill-sky-pop' />
      <path d='M24 54 C 22 14, 98 14, 96 54' fill='none' strokeWidth='10' strokeLinecap='round' className='stroke-ink-black' />
      <path d='M24 54 C 22 14, 98 14, 96 54' fill='none' strokeWidth='5' strokeLinecap='round' className='stroke-bubblegum' />
      <rect x='16' y='46' width='14' height='26' rx='7' strokeWidth='3' className='fill-bubblegum stroke-ink-black' />
      <rect x='90' y='46' width='14' height='26' rx='7' strokeWidth='3' className='fill-bubblegum stroke-ink-black' />
      <circle cx='47' cy='58' r='3.5' className='fill-ink-black' />
      <path d='M65 58 q6 -7 12 0' fill='none' strokeWidth='3' strokeLinecap='round' className='stroke-ink-black' />
      <path d='M50 72 q10 9 20 0' fill='none' strokeWidth='3' strokeLinecap='round' className='stroke-ink-black' />
      <circle cx='40' cy='70' r='4' className='fill-bubblegum' />
      <circle cx='80' cy='70' r='4' className='fill-bubblegum' />
      <path d='M106 8 v14 M99 15 h14' fill='none' strokeWidth='2.5' strokeLinecap='round' className='stroke-ink-black' />
      <path d='M10 22 v8 M6 26 h8' fill='none' strokeWidth='2' strokeLinecap='round' className='stroke-ink-black' />
    </motion.svg>
  );
}

/* --------------------------------------------------------------------- */
/*                          SCROLL PROGRESS BAR                           */
/* --------------------------------------------------------------------- */

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className='fixed inset-x-0 top-0 z-60 h-1.5 origin-left border-b border-foreground bg-primary'
    />
  );
}

/* --------------------------------------------------------------------- */
/*                              THEME TOGGLE                              */
/* --------------------------------------------------------------------- */

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const systemDark = useSystemDark();
  const isDark = theme === 'dark' || (theme === 'system' && systemDark);

  return (
    <Button
      variant='ghost'
      size='icon'
      aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
      className='rounded-full'
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      <AnimatePresence mode='wait' initial={false}>
        {mounted && (
          <motion.span
            key={isDark ? 'moon' : 'sun'}
            initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className='flex'
          >
            {isDark ? <Sun className='size-4' /> : <MoonStar className='size-4' />}
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  );
}

/* --------------------------------------------------------------------- */
/*                                 NAVBAR                                 */
/* --------------------------------------------------------------------- */

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const sectionIds = useMemo(() => navLinks.map((l) => l.id), []);
  const activeSection = useActiveSection(sectionIds);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Kunci scroll body saat mobile menu terbuka */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  /* Escape menutup menu */
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      <ScrollProgressBar />
      <header
        className={cn(
          'sticky top-0 z-50 w-full border-b transition-colors duration-300',
          scrolled || menuOpen
            ? 'border-foreground/15 bg-background/90 backdrop-blur-md'
            : 'border-transparent bg-background'
        )}
      >
        <div
          className={cn(
            container,
            'grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]'
          )}
        >
          {/* Logo */}
          <Link
            href='/'
            aria-label='B-Mark beranda'
            className='group flex items-center gap-2.5 justify-self-start'
          >
            <motion.span
              whileHover={{ rotate: -8, scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              className='flex size-9 items-center justify-center rounded-lg border border-foreground bg-primary text-primary-foreground'
            >
              <Library className='size-4' />
            </motion.span>
            <span className='font-heading text-2xl font-bold tracking-[-0.028em]'>
              B-Mark
            </span>
          </Link>

          {/* Desktop nav dengan pill aktif mint */}
          <nav aria-label='Utama' className='hidden items-center gap-1 justify-self-center md:flex'>
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={cn(
                    'relative rounded-pills px-4 py-1.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'text-primary-foreground'
                      : 'text-foreground/70 hover:bg-foreground/5 hover:text-foreground'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId='nav-active-pill'
                      className='absolute inset-0 rounded-pills border border-foreground bg-primary'
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className='relative z-10'>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className='flex items-center gap-1.5 justify-self-end sm:gap-2'>
            <ThemeToggle />
            <Button variant='ghost' size='sm' asChild className='hidden sm:inline-flex'>
              <Link href='/login'>Masuk</Link>
            </Button>
            <Button variant='pill' size='sm' asChild className='hidden sm:inline-flex'>
              <Link href='/register'>
                Mulai Gratis
                <ArrowRight className='transition-transform duration-200 group-hover/button:translate-x-0.5' />
              </Link>
            </Button>
            <Button
              variant='outline'
              size='icon'
              className='md:hidden'
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <AnimatePresence mode='wait' initial={false}>
                <motion.span
                  key={menuOpen ? 'x' : 'menu'}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className='flex'
                >
                  {menuOpen ? <X className='size-5' /> : <Menu className='size-5' />}
                </motion.span>
              </AnimatePresence>
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              aria-label='Menu mobile'
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className='overflow-hidden border-t border-foreground/15 bg-background md:hidden'
            >
              <motion.div
                variants={staggerContainer}
                initial='hidden'
                animate='show'
                className={cn(container, 'flex flex-col gap-1 pb-6 pt-3')}
              >
                {navLinks.map((link) => (
                  <motion.div key={link.label} variants={fadeUpItem}>
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        'flex items-center justify-between rounded-buttons px-4 py-3 text-base font-bold transition-colors hover:bg-foreground/5',
                        activeSection === link.id && 'bg-primary text-primary-foreground'
                      )}
                    >
                      {link.label}
                      <ArrowUpRight className='size-4' />
                    </Link>
                  </motion.div>
                ))}
                <motion.div variants={fadeUpItem} className='mt-3 grid grid-cols-2 gap-3'>
                  <Button variant='outline' size='lg' asChild>
                    <Link href='/login' onClick={() => setMenuOpen(false)}>Masuk</Link>
                  </Button>
                  <Button size='lg' asChild>
                    <Link href='/register' onClick={() => setMenuOpen(false)}>Mulai Gratis</Link>
                  </Button>
                </motion.div>
              </motion.div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

/* --------------------------------------------------------------------- */
/*                         HERO MOCKUP (INTERAKTIF)                       */
/* --------------------------------------------------------------------- */

function Mockup() {
  const reduce = useReducedMotion();
  const [query, setQuery] = useState('');
  const [favs, setFavs] = useState<Set<string>>(
    () => new Set([mockBookmarks[1].title])
  );

  /* Tilt 3D mengikuti kursor */
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(useTransform(tiltY, [-0.5, 0.5], [5, -5]), {
    stiffness: 140,
    damping: 18
  });
  const rotateY = useSpring(useTransform(tiltX, [-0.5, 0.5], [-5, 5]), {
    stiffness: 140,
    damping: 18
  });

  const onMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    tiltX.set((e.clientX - rect.left) / rect.width - 0.5);
    tiltY.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const q = query.trim().toLowerCase();
  const results = mockBookmarks.filter(
    (b) =>
      !q || [b.title, b.url, ...b.tags].join(' ').toLowerCase().includes(q)
  );

  const toggleFav = (title: string) =>
    setFavs((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className='relative mx-auto mt-14 max-w-3xl md:mt-20'
      style={{ perspective: 1200 }}
    >
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={reduce ? undefined : { rotateX, rotateY }}
        className={cn(cardBase, 'relative overflow-hidden text-left')}
      >
        {/* Chrome bar + pencarian */}
        <div className='flex items-center gap-3 border-b border-foreground px-4 py-3 sm:px-5'>
          <div className='flex gap-1.5' aria-hidden>
            <span className='size-3 rounded-full border border-foreground bg-bubblegum' />
            <span className='size-3 rounded-full border border-foreground bg-peach-pop' />
            <span className='size-3 rounded-full border border-foreground bg-primary' />
          </div>
          <label className='flex h-9 min-w-0 flex-1 items-center gap-2 rounded-buttons border border-foreground/30 bg-background px-3 text-xs transition-colors focus-within:border-foreground'>
            <Search className='size-3.5 shrink-0 text-muted-foreground' />
            <input
              type='search'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label='Cari bookmark contoh'
              placeholder='Coba ketik: tailwind, design, dev...'
              className='min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground'
            />
            {query && (
              <button
                type='button'
                onClick={() => setQuery('')}
                aria-label='Hapus pencarian'
                className='rounded-full p-0.5 text-muted-foreground transition-colors hover:text-foreground'
              >
                <X className='size-3.5' />
              </button>
            )}
          </label>
          <Sparkles className='hidden size-4 shrink-0 sm:block' />
        </div>

        {/* Bookmark rows */}
        <div className='grid min-h-[17rem] content-start gap-3 p-4 sm:grid-cols-2 sm:p-6'>
          <AnimatePresence mode='popLayout' initial={false}>
            {results.map((b) => {
              const idx = mockBookmarks.indexOf(b);
              const isFav = favs.has(b.title);
              return (
                <motion.div
                  key={b.title}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  whileHover={{ y: -3 }}
                  className='group flex items-start gap-3 rounded-cards border border-foreground bg-background p-4'
                >
                  <span
                    className={cn(
                      'flex size-10 shrink-0 items-center justify-center rounded-lg border border-foreground text-sm font-bold text-ink-black',
                      pastel[idx % pastel.length]
                    )}
                  >
                    {b.letter}
                  </span>
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-bold'>{b.title}</p>
                    <p className='mt-0.5 truncate text-xs text-muted-foreground'>{b.url}</p>
                    <div className='mt-2 flex flex-wrap items-center gap-1.5'>
                      {b.tags.map((t, ti) => (
                        <span
                          key={t}
                          className={cn(
                            'rounded-tags border border-foreground/40 px-2 py-0.5 text-[10px] font-bold text-ink-black',
                            pastel[(idx + ti + 1) % pastel.length]
                          )}
                        >
                          {t}
                        </span>
                      ))}
                      <motion.button
                        type='button'
                        whileTap={{ scale: 0.8 }}
                        onClick={() => toggleFav(b.title)}
                        aria-pressed={isFav}
                        aria-label={isFav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
                        className='ml-auto rounded-full p-0.5'
                      >
                        <Star
                          className={cn(
                            'size-4 transition-colors',
                            isFav
                              ? 'fill-peach-pop text-foreground'
                              : 'text-muted-foreground/50 group-hover:text-foreground'
                          )}
                        />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {results.length === 0 && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='col-span-full py-10 text-center text-sm text-muted-foreground'
            >
              Belum ada bookmark yang cocok. Coba kata kunci lain.
            </motion.p>
          )}
        </div>

        <p className='border-t border-foreground/15 px-5 py-3 text-xs text-muted-foreground' aria-live='polite'>
          {results.length} bookmark · {favs.size} favorit · klik bintang untuk menandai
        </p>
      </motion.div>

      {/* Chip melayang */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.4, duration: 0.4, ease: 'easeOut' }}
        className='absolute -right-4 -top-6 hidden sm:block md:-right-10'
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className={cn(cardBase, 'flex items-center gap-2.5 px-3.5 py-2.5')}
        >
          <CheckCircle2 className='size-4 shrink-0' />
          <div className='text-xs'>
            <p className='font-bold'>Metadata terambil otomatis</p>
            <p className='text-muted-foreground'>Title, favicon, preview</p>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.6, duration: 0.4, ease: 'easeOut' }}
        className='absolute -bottom-6 -left-4 hidden sm:block md:-left-10'
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className={cn(cardBase, 'flex items-center gap-2.5 px-3.5 py-2.5')}
        >
          <Tag className='size-4 shrink-0' />
          <p className='text-xs font-bold'>#tutorial · tersimpan</p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* --------------------------------------------------------------------- */
/*                                  HERO                                  */
/* --------------------------------------------------------------------- */

const heroDotsA: Dot[] = [
  { x: '8%', y: '16%', s: 12, c: 0 },
  { x: '18%', y: '58%', s: 8, c: 1 },
  { x: '30%', y: '8%', s: 8, c: 2 },
  { x: '5%', y: '76%', s: 10, c: 3 }
];
const heroDotsB: Dot[] = [
  { x: '90%', y: '14%', s: 12, c: 1 },
  { x: '80%', y: '50%', s: 8, c: 3 },
  { x: '94%', y: '70%', s: 10, c: 0 },
  { x: '70%', y: '6%', s: 8, c: 2 }
];

function Hero() {
  const reduce = useReducedMotion();

  /* Parallax confetti mengikuti kursor */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 18 });
  const sy = useSpring(my, { stiffness: 50, damping: 18 });
  const aX = useTransform(sx, (v) => v * 0.04);
  const aY = useTransform(sy, (v) => v * 0.04);
  const bX = useTransform(sx, (v) => v * -0.03);
  const bY = useTransform(sy, (v) => v * -0.03);

  const onMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - rect.left - rect.width / 2);
    my.set(e.clientY - rect.top - rect.height / 2);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section onMouseMove={onMove} onMouseLeave={onLeave} className='relative overflow-hidden'>
      {/* Pola titik ala kertas, memudar ke bawah */}
      <div
        aria-hidden
        className='absolute inset-0'
        style={{
          backgroundImage:
            'radial-gradient(hsl(var(--foreground) / 0.14) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 0%, black 40%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 50% 0%, black 40%, transparent 100%)'
        }}
      />

      {/* Confetti */}
      <motion.div aria-hidden className='pointer-events-none absolute inset-0 hidden sm:block' style={{ x: aX, y: aY }}>
        <ConfettiDots dots={heroDotsA} />
      </motion.div>
      <motion.div aria-hidden className='pointer-events-none absolute inset-0 hidden sm:block' style={{ x: bX, y: bY }}>
        <ConfettiDots dots={heroDotsB} />
      </motion.div>

      <div className={cn(container, 'relative pb-16 pt-14 md:pb-20 md:pt-20')}>
        <Mascot className='absolute left-2 top-48 hidden w-24 lg:block xl:left-8 xl:w-28' />

        <motion.div
          variants={staggerContainer}
          initial='hidden'
          animate='show'
          className='mx-auto max-w-3xl text-center'
        >
          {/* Badge */}
          <motion.div
            variants={fadeUpItem}
            className='mx-auto flex w-fit items-center gap-2.5 rounded-tags border border-foreground bg-card px-4 py-1.5 text-xs font-bold'
          >
            <span className='relative flex size-2.5'>
              <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-primary' />
              <span className='relative inline-flex size-2.5 rounded-full border border-foreground bg-primary' />
            </span>
            v2.0 — Sekarang dalam Public Beta
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={fadeUpItem}
            className='mt-7 text-balance font-heading text-5xl font-bold leading-[1.05] tracking-[-0.028em] sm:text-6xl md:text-7xl'
          >
            Kelola <Swash>Bookmark Anda</Swash> dengan Lebih{' '}
            <span className='relative inline-block'>
              Mudah
              <motion.svg
                viewBox='0 0 120 12'
                preserveAspectRatio='none'
                aria-hidden
                className='absolute -bottom-2 left-0 h-3 w-full overflow-visible'
              >
                <motion.path
                  d='M3 9 C 30 3, 55 10, 80 6 S 110 4, 117 7'
                  fill='none'
                  strokeWidth='4'
                  strokeLinecap='round'
                  className='stroke-sky-pop'
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8, delay: 0.9, ease: 'easeOut' }}
                />
              </motion.svg>
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUpItem}
            className='mx-auto mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg'
          >
            Tempat untuk menyimpan, mengorganisir, dan menemukan kembali semua
            bookmark favorit Anda. Cepat, elegan, dan selalu siap membantu.
          </motion.p>

          {/* CTA: mint + outline gelap */}
          <motion.div
            variants={fadeUpItem}
            className='mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row'
          >
            <Button size='lg' asChild className='w-full sm:w-auto sm:px-8'>
              <Link href='/register'>
                Mulai Gratis
                <ArrowRight className='transition-transform duration-200 group-hover/button:translate-x-0.5' />
              </Link>
            </Button>
            <Button size='lg' variant='outline' asChild className='w-full sm:w-auto sm:px-8'>
              <Link href='/login'>Masuk</Link>
            </Button>
          </motion.div>

          <motion.p variants={fadeUpItem} className='mt-4 text-xs text-muted-foreground'>
            Tidak perlu kartu kredit. Siap dalam 30 detik.
          </motion.p>

          {/* Trust row */}
          <motion.div variants={fadeUpItem} className='mt-6 flex items-center justify-center gap-3'>
            <div className='flex -space-x-2'>
              {['A', 'B', 'C', 'D'].map((l, i) => (
                <span
                  key={l}
                  className={cn(
                    'flex size-8 items-center justify-center rounded-full border border-foreground text-[11px] font-bold text-ink-black',
                    i === 3 ? 'bg-primary' : pastel[i % pastel.length]
                  )}
                >
                  {l}
                </span>
              ))}
            </div>
            <p className='text-xs text-muted-foreground'>
              Dipercaya oleh <span className='font-bold text-foreground'>10.000+</span> pengguna
            </p>
          </motion.div>
        </motion.div>

        <Mockup />

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.6 }}
          className='mt-14 flex justify-center md:mt-16'
        >
          <Link
            href='#features'
            aria-label='Gulir ke bagian fitur'
            className='flex size-10 items-center justify-center rounded-full border border-foreground bg-card transition-colors hover:bg-primary hover:text-primary-foreground'
          >
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChevronDown className='size-4' />
            </motion.span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/*                                MARQUEE                                 */
/* --------------------------------------------------------------------- */

function Marquee() {
  const items = [...marqueeItems, ...marqueeItems];
  return (
    <div aria-hidden className='overflow-hidden border-y border-foreground bg-card py-3'>
      <motion.div
        className='flex w-max items-center gap-8 whitespace-nowrap pr-8'
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 32, ease: 'linear', repeat: Infinity }}
      >
        {items.map((item, i) => (
          <span key={i} className='flex items-center gap-8 text-sm font-bold'>
            {item}
            <span
              className={cn(
                'size-2.5 rounded-full border border-foreground',
                confettiColors[i % confettiColors.length]
              )}
            />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* --------------------------------------------------------------------- */
/*                          STATS + COUNT-UP                              */
/* --------------------------------------------------------------------- */

function AnimatedStat({
  icon: Icon,
  value,
  suffix = '',
  label,
  tone
}: {
  icon: LucideIcon;
  value: number;
  suffix?: string;
  label: string;
  tone: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const [display, setDisplay] = useState('0');

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v).toLocaleString('id-ID'))
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <div ref={ref} className='group flex flex-col items-center text-center'>
      <div
        className={cn(
          'mb-4 flex size-12 items-center justify-center rounded-xl border border-foreground text-ink-black transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110',
          tone
        )}
      >
        <Icon className='size-5' />
      </div>
      <div className='text-4xl font-bold tabular-nums'>
        {display}
        {suffix}
      </div>
      <div className='mt-1 text-sm text-muted-foreground'>{label}</div>
    </div>
  );
}

function Stats() {
  return (
    <section>
      <div className={cn(container, 'py-16 md:py-20')}>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6'>
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className={cn(cardBase, 'p-7')}
            >
              <AnimatedStat
                icon={s.icon}
                value={s.value}
                suffix={s.suffix}
                label={s.label}
                tone={pastel[i % pastel.length]}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/*                            SHARED SECTION UI                           */
/* --------------------------------------------------------------------- */

function SectionHeading({
  badgeIcon: BadgeIcon,
  badgeLabel,
  title,
  highlight,
  description,
  seed = 0
}: {
  badgeIcon: LucideIcon;
  badgeLabel: string;
  title: string;
  highlight: string;
  description: string;
  seed?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5 }}
      className='relative mx-auto max-w-2xl text-center'
    >
      <div aria-hidden className='pointer-events-none absolute inset-0 hidden sm:block'>
        <ConfettiDots dots={sectionDots[seed % sectionDots.length]} />
      </div>
      <span className='inline-flex items-center gap-1.5 rounded-tags border border-foreground bg-card px-3 py-1 text-xs font-bold'>
        <BadgeIcon className='size-3.5' />
        {badgeLabel}
      </span>
      <h2 className='mt-5 text-balance font-heading text-4xl font-bold leading-[1.1] tracking-[-0.028em] sm:text-5xl'>
        {title} <Swash>{highlight}</Swash>
      </h2>
      <p className='mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:text-lg'>
        {description}
      </p>
    </motion.div>
  );
}

/* --------------------------------------------------------------------- */
/*                                FEATURES                                */
/* --------------------------------------------------------------------- */

const FeatureCard = memo(function FeatureCard({
  feature,
  index
}: {
  feature: (typeof features)[number];
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{
        duration: 0.5,
        delay: (index % 3) * 0.08,
        ease: [0.22, 1, 0.36, 1]
      }}
      whileHover={{ y: -6, rotate: index % 2 ? 0.6 : -0.6 }}
      className={cn(cardBase, 'group flex h-full flex-col p-7')}
    >
      <div
        className={cn(
          'flex size-12 shrink-0 items-center justify-center rounded-xl border border-foreground text-ink-black transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110',
          pastel[index % pastel.length]
        )}
      >
        <feature.icon className='size-5' />
      </div>
      <h3 className='mt-5 font-sans text-xl font-bold'>{feature.title}</h3>
      <p className='mt-2 flex-1 text-sm leading-relaxed text-muted-foreground'>
        {feature.description}
      </p>
      <span className='mt-5 inline-flex items-center gap-1 text-xs font-bold opacity-0 transition-opacity duration-300 group-hover:opacity-100'>
        Pelajari lebih lanjut
        <ArrowUpRight className='size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5' />
      </span>
    </motion.div>
  );
});

function Features() {
  return (
    <section id='features' className='scroll-mt-20'>
      <div className={cn(container, 'py-20 md:py-24')}>
        <SectionHeading
          badgeIcon={Sparkles}
          badgeLabel='Fitur'
          title='Apa yang membuat'
          highlight='B-Mark berbeda?'
          description='Dirancang untuk membantu Anda mengelola bookmark dengan lebih efisien. Semua yang Anda butuhkan dalam satu tempat.'
          seed={0}
        />
        <div className='mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'>
          {features.map((feature, i) => (
            <FeatureCard key={feature.title} feature={feature} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/*                              TESTIMONIALS                               */
/* --------------------------------------------------------------------- */

const TestimonialCard = memo(function TestimonialCard({
  t,
  index
}: {
  t: (typeof testimonials)[number];
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -6, rotate: index % 2 ? 0.8 : -0.8 }}
      className={cn(cardBase, 'flex h-full flex-col justify-between p-7')}
    >
      <div>
        <Quote className='size-7' />
        <p className='mt-4 text-base leading-relaxed'>“{t.quote}”</p>
      </div>
      <div className='mt-7 flex items-center gap-3'>
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-full border border-foreground text-sm font-bold text-ink-black',
            pastel[index % pastel.length]
          )}
        >
          {t.initial}
        </span>
        <div className='min-w-0'>
          <p className='truncate text-sm font-bold'>{t.name}</p>
          <p className='truncate text-xs text-muted-foreground'>{t.role}</p>
        </div>
        <div className='ml-auto flex shrink-0 gap-0.5' aria-label='Rating 5 dari 5'>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className='size-3.5 fill-peach-pop text-foreground' />
          ))}
        </div>
      </div>
    </motion.div>
  );
});

function Testimonials() {
  return (
    <section id='testimonials' className='scroll-mt-20'>
      <div className={cn(container, 'py-20 md:py-24')}>
        <SectionHeading
          badgeIcon={Star}
          badgeLabel='Testimoni'
          title='Dicintai oleh'
          highlight='ribuan pengguna'
          description='Berikut cerita nyata dari mereka yang sudah merapikan bookmark-nya bersama B-Mark.'
          seed={1}
        />
        <div className='mt-14 grid grid-cols-1 gap-5 md:grid-cols-3'>
          {testimonials.map((t, i) => (
            <TestimonialCard key={t.name} t={t} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/*                              FAQ ACCORDION                              */
/* --------------------------------------------------------------------- */

function FaqItem({
  faq,
  index,
  isOpen,
  onToggle
}: {
  faq: (typeof faqs)[number];
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const panelId = 'faq-panel-' + index;
  return (
    <div
      className={cn(
        'overflow-hidden rounded-cards border transition-colors',
        isOpen
          ? 'border-foreground bg-card'
          : 'border-foreground/40 bg-card/60 hover:border-foreground'
      )}
    >
      <button
        type='button'
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className='flex w-full items-center justify-between gap-4 px-5 py-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/60'
      >
        <span className='text-sm font-bold sm:text-base'>{faq.question}</span>
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.2 }}
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-full border border-foreground transition-colors',
            isOpen ? 'bg-primary text-primary-foreground' : 'bg-background'
          )}
        >
          <Plus className='size-4' />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role='region'
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className='px-5 pb-5 text-sm leading-relaxed text-muted-foreground'>
              {faq.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id='faq' className='scroll-mt-20'>
      <div className={cn(container, 'max-w-3xl py-20 md:py-24')}>
        <SectionHeading
          badgeIcon={HelpCircle}
          badgeLabel='FAQ'
          title='Pertanyaan yang'
          highlight='sering diajukan'
          description='Tidak menemukan jawaban yang Anda cari? Hubungi kami kapan saja.'
          seed={0}
        />
        <div className='mt-12 space-y-3'>
          {faqs.map((faq, i) => (
            <FaqItem
              key={faq.question}
              faq={faq}
              index={i}
              isOpen={openIndex === i}
              onToggle={() => setOpenIndex((prev) => (prev === i ? null : i))}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/*                                   CTA                                  */
/* --------------------------------------------------------------------- */

const ctaDots: Dot[] = [
  { x: '6%', y: '16%', s: 12, c: 0 },
  { x: '14%', y: '74%', s: 8, c: 1 },
  { x: '90%', y: '20%', s: 10, c: 2 },
  { x: '84%', y: '78%', s: 12, c: 3 },
  { x: '50%', y: '6%', s: 8, c: 1 }
];

function Cta() {
  return (
    <section>
      <div className={cn(container, 'pb-20 md:pb-24')}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className='relative overflow-hidden rounded-large border border-foreground bg-card px-6 py-14 text-center sm:px-12 md:py-20'
        >
          <div aria-hidden className='pointer-events-none absolute inset-0'>
            <ConfettiDots dots={ctaDots} />
          </div>
          <h2 className='relative mx-auto max-w-2xl text-balance font-heading text-4xl font-bold leading-[1.1] tracking-[-0.028em] sm:text-5xl'>
            Siap memulai <Swash>perjalanan</Swash> Anda?
          </h2>
          <p className='relative mx-auto mt-5 max-w-lg text-base text-muted-foreground sm:text-lg'>
            Bergabung dengan ribuan pengguna yang sudah mempercayakan bookmark
            mereka kepada B-Mark. Mulai gratis hari ini.
          </p>
          <div className='relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row'>
            <Button size='lg' asChild className='w-full sm:w-auto sm:px-8'>
              <Link href='/register'>
                Daftar Sekarang
                <ArrowRight className='transition-transform duration-200 group-hover/button:translate-x-0.5' />
              </Link>
            </Button>
            <Button size='lg' variant='outline' asChild className='w-full sm:w-auto sm:px-8'>
              <Link href='/login'>Masuk</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/*                                FOOTER                                  */
/* --------------------------------------------------------------------- */

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden className={className}>
      <path d='M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12' />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden className={className}>
      <path d='M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z' />
    </svg>
  );
}

const socialLinks = [
  { Icon: GithubIcon, href: 'https://github.com', label: 'GitHub', hover: 'hover:bg-sky-pop' },
  { Icon: XIcon, href: 'https://twitter.com', label: 'Twitter / X', hover: 'hover:bg-peach-pop' },
  { Icon: Mail, href: 'mailto:hello@b-mark.app', label: 'Email', hover: 'hover:bg-bubblegum' }
];

const footerColumns = [
  {
    title: 'Produk',
    links: [
      { href: '/#features', label: 'Fitur' },
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/register', label: 'Daftar' },
      { href: '/login', label: 'Masuk' }
    ]
  },
  {
    title: 'Sumber Daya',
    links: [
      { href: '#', label: 'Dokumentasi' },
      { href: '#', label: 'Blog' },
      { href: '#', label: 'Panduan' },
      { href: '#', label: 'Changelog' }
    ]
  },
  {
    title: 'Perusahaan',
    links: [
      { href: '#', label: 'Tentang' },
      { href: '#', label: 'Kontak' },
      { href: '#', label: 'Kebijakan Privasi' },
      { href: '#', label: 'Syarat & Ketentuan' }
    ]
  }
];

function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email || status === 'loading') return;
    setStatus('loading');
    /* TODO: sambungkan ke API newsletter sesungguhnya */
    timers.current.push(
      setTimeout(() => {
        setStatus('success');
        setEmail('');
        timers.current.push(setTimeout(() => setStatus('idle'), 3000));
      }, 900)
    );
  };

  return (
    <form onSubmit={handleSubmit} className='mt-6 max-w-sm'>
      <label htmlFor='newsletter-email' className='mb-2 block text-xs font-bold'>
        Kabar terbaru dari B-Mark
      </label>
      <div className='flex gap-2'>
        <div className='relative min-w-0 flex-1'>
          <Mail className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
          <input
            id='newsletter-email'
            type='email'
            required
            autoComplete='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='Email kamu'
            className='h-10 w-full rounded-buttons border border-foreground bg-card pl-9 pr-3 text-sm outline-none transition focus:ring-3 focus:ring-ring/60'
          />
        </div>
        <Button
          type='submit'
          size='icon'
          aria-label='Berlangganan'
          disabled={status === 'loading'}
          className='shrink-0'
        >
          <AnimatePresence mode='wait' initial={false}>
            {status === 'success' ? (
              <motion.span key='ok' initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} className='flex'>
                <CheckCircle2 className='size-4' />
              </motion.span>
            ) : (
              <motion.span key='send' initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} className='flex'>
                <Send className='size-4' />
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </div>
      <p role='status' aria-live='polite' className='mt-2 h-4 text-xs text-muted-foreground'>
        {status === 'success' ? 'Terima kasih! Cek inbox kamu.' : ''}
      </p>
    </form>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className='border-t border-foreground'>
      <div className={cn(container, 'grid gap-12 py-14 md:py-16 lg:grid-cols-[1.2fr_2fr]')}>
        <div className='max-w-sm'>
          <Link href='/' className='inline-flex items-center gap-2.5'>
            <span className='flex size-9 items-center justify-center rounded-lg border border-foreground bg-primary text-primary-foreground'>
              <Library className='size-4' />
            </span>
            <span className='font-heading text-2xl font-bold tracking-[-0.028em]'>B-Mark</span>
          </Link>
          <p className='mt-4 text-sm leading-relaxed text-muted-foreground'>
            Tempat untuk menyimpan, mengorganisir, dan menemukan kembali semua
            bookmark favorit Anda. Cepat, elegan, dan selalu siap membantu.
          </p>

          <NewsletterForm />

          <div className='mt-2 flex items-center gap-2'>
            {socialLinks.map((social) => (
              <motion.a
                key={social.label}
                href={social.href}
                aria-label={social.label}
                target={social.href.startsWith('http') ? '_blank' : undefined}
                rel={social.href.startsWith('http') ? 'noreferrer' : undefined}
                whileHover={{ y: -3, rotate: -6 }}
                whileTap={{ scale: 0.92 }}
                className={cn(
                  'flex size-10 items-center justify-center rounded-buttons border border-foreground/40 text-foreground transition-colors hover:border-foreground hover:text-ink-black',
                  social.hover
                )}
              >
                <social.Icon className='size-4' />
              </motion.a>
            ))}
          </div>
        </div>

        <nav aria-label='Footer' className='grid grid-cols-2 gap-8 sm:grid-cols-3'>
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className='font-sans text-sm font-bold'>{column.title}</h3>
              <ul className='mt-4 space-y-3'>
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className='inline-block text-sm text-muted-foreground transition-all hover:translate-x-1 hover:text-foreground hover:underline'
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className='border-t border-foreground/15'>
        <div className={cn(container, 'flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted-foreground sm:flex-row')}>
          <p suppressHydrationWarning>&copy; {year} B-Mark. All rights reserved.</p>
          <p className='flex items-center gap-1.5'>
            Dibuat dengan
            <Heart className='size-3.5 fill-bubblegum text-foreground' />
            menggunakan Next.js, NestJS &amp; Prisma
          </p>
        </div>
      </div>
    </footer>
  );
}

/* --------------------------------------------------------------------- */
/*                             BACK TO TOP BUTTON                          */
/* --------------------------------------------------------------------- */

function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type='button'
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label='Kembali ke atas'
          className='fixed bottom-6 right-6 z-50 flex size-11 items-center justify-center rounded-full border border-foreground bg-card transition-colors hover:bg-primary hover:text-primary-foreground'
        >
          <ArrowUp className='size-4' />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/* --------------------------------------------------------------------- */
/*                               HALAMAN HOME                              */
/* --------------------------------------------------------------------- */

export default function Home() {
  return (
    <MotionConfig reducedMotion='user'>
      <div className='min-h-screen overflow-x-clip bg-background text-foreground'>
        <Navbar />
        <main>
          <Hero />
          <Marquee />
          <Stats />
          <Features />
          <Testimonials />
          <Faq />
          <Cta />
        </main>
        <Footer />
        <BackToTop />
      </div>
    </MotionConfig>
  );
}
