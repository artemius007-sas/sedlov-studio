import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ChevronLeft, ChevronRight, Scissors, Send } from 'lucide-react'

const TG_URL = 'https://t.me/artemsonod'
const LIVE_URL = 'https://blade-craft.pages.dev/'

/* ───────────────────────── Проекты ───────────────────────── */

const PROJECTS = [
  {
    id: 'blade',
    name: 'BLADE & CRAFT',
    year: 2026,
    tags: ['Веб-сервис', 'Онлайн-запись', 'Telegram API'],
    desc: 'Сайт барбершопа с онлайн-записью. Клиент выбирает услугу и время, а мастер сразу получает заявку в Telegram.',
    url: LIVE_URL,
    art: 'barber',
    frame: false,
  },
  {
    id: 'lumen',
    name: 'LUMEN DENTAL',
    year: 2026,
    tags: ['Лендинг', 'Запись на приём', 'Прайс'],
    desc: 'Концепт сайта частной стоматологии: спокойные цвета, понятные цены и запись без звонка.',
    art: { bg: '#DCEFEA', fg: '#0F2E2B', accent: '#0F766E', shape: 'arch', sub: 'Lumen Dental', title: 'Улыбка без страха', cta: 'Записаться' },
    frame: true,
  },
  {
    id: 'terra',
    name: 'TERRA COFFEE',
    year: 2026,
    tags: ['Интернет-магазин', 'Подписка', 'Оплата'],
    desc: 'Концепт магазина свежей обжарки: выбор помола и подписка на каждую неделю.',
    art: { bg: '#3B2A20', fg: '#F3E7D8', accent: '#D9A066', shape: 'circles', sub: 'Terra Coffee', title: 'Свежая обжарка', cta: 'В каталог' },
    frame: false,
  },
  {
    id: 'atlas',
    name: 'ATLAS CARGO',
    year: 2026,
    tags: ['Корпоративный сайт', 'Калькулятор', 'Кабинет'],
    desc: 'Концепт сайта логистической компании: расчёт стоимости перевозки и отслеживание груза.',
    art: { bg: '#1F2937', fg: '#E5E7EB', accent: '#38BDF8', shape: 'grid', sub: 'Atlas Cargo', title: 'Груз точно в срок', cta: 'Рассчитать' },
    frame: false,
  },
  {
    id: 'pulse',
    name: 'PULSE STUDIO',
    year: 2026,
    tags: ['Мобильный лендинг', 'Расписание', 'Абонементы'],
    desc: 'Концепт сайта фитнес-студии: расписание занятий и покупка абонемента в три шага.',
    art: { bg: '#E4E0FF', fg: '#1E1B4B', accent: '#5B4BFF', shape: 'bars', sub: 'Pulse Studio', title: 'Тренируйся в ритм', cta: 'Выбрать абонемент' },
    frame: true,
  },
  {
    id: 'maison',
    name: 'MAISON FLORA',
    year: 2026,
    tags: ['Каталог', 'Доставка', 'Telegram-бот'],
    desc: 'Концепт цветочной мастерской: собери букет, выбери время доставки и оплати в чате.',
    art: { bg: '#F6D9D3', fg: '#3A1F1B', accent: '#B4443A', shape: 'petals', sub: 'Maison Flora', title: 'Цветы к вашему дню', cta: 'Собрать букет' },
    frame: false,
  },
]

const RING_ITEMS = [...PROJECTS, ...PROJECTS]
const N = RING_ITEMS.length
const mod = (a, n = N) => ((a % n) + n) % n
const pad = (n) => String(n).padStart(2, '0')

/* ───────── Траектория карточек (композиция как на референсе) ─────────
   Слот 0 — активный проект. При прокрутке карточка плавно едет
   слот 1 → слот 0 → слот 5 … по замкнутой кривой (Catmull-Rom).
   x, y — центр карточки в долях экрана; r — поворот (deg);
   rx, ry — наклон в перспективе (deg); s — масштаб.                   */

const KF_DESKTOP = [
   { x: 0.36, y: 0.56, r: -2, rx: -2, ry: 5, s: 1 },   // 0 нижняя точка дуги (центр)
  { x: 0.65, y: 0.45, r: 3, rx: 2, ry: -9, s: 1 },    // 1 дуга плавно поднимается вправо
  { x: 0.94, y: 0.32, r: -3, rx: 3, ry: -16, s: 1 },  // 2 правый верхний край полукруга
  { x: 1.40, y: 0.16, r: 4, rx: 0, ry: -22, s: 1 },   // 3 ушла за правый верхний край
  { x: -0.40, y: 0.16, r: -4, rx: 0, ry: 22, s: 1 },  // 4 выходит из-за левого верхнего края
  { x: 0.06, y: 0.34, r: 3, rx: -2, ry: 12, s: 1 },   // 5 левый верхний край полукруга
]



const KF_MOBILE = [
    { x: 0.50, y: 0.44, r: -2, rx: 0, ry: 0, s: 1 },
  { x: 1.02, y: 0.35, r: 4, rx: 2, ry: -14, s: 1 },
  { x: 1.55, y: 0.24, r: -4, rx: 0, ry: -20, s: 1 },
  { x: 2.10, y: 0.12, r: 5, rx: 0, ry: -24, s: 1 },
  { x: -1.10, y: 0.12, r: -5, rx: 0, ry: 24, s: 1 },
  { x: -0.02, y: 0.35, r: 4, rx: 2, ry: 14, s: 1 },
]

const cr = (p0, p1, p2, p3, t) => {
  const t2 = t * t
  const t3 = t2 * t
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  )
}

function sample(K, s) {
  const mobile = K === KF_MOBILE
  const angle = (s / N) * Math.PI * 2
  const rx = mobile ? 0.62 : 0.44
  const ry = mobile ? 0.16 : 0.22
  const cx = mobile ? 0.50 : 0.42
  const cy = mobile ? 0.28 : 0.34
  return {
    x: cx + Math.sin(angle) * rx,
    y: cy + Math.cos(angle) * ry,
    r: 0,
    rx: 0,
    ry: 0,
    s: 1,
  }
}

function useViewport() {
  const read = () => ({ vw: window.innerWidth, vh: window.innerHeight })
  const [v, setV] = useState(read)
  useEffect(() => {
    const on = () => setV(read())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return { ...v, mobile: v.vw < 1024 || v.vw / v.vh < 1.1 }
}

/* ───────────────────────── Часы ───────────────────────── */

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

/* ───────────────────── HUD: рамка-видоискатель ───────────────────── */

function Corners() {
  const base = 'pointer-events-none fixed z-20 size-5 border-ink/70'
  return (
    <>
      <span className={`${base} left-3 top-3 border-l border-t`} />
      <span className={`${base} right-3 top-3 border-r border-t`} />
      <span className={`${base} bottom-3 left-3 border-b border-l`} />
      <span className={`${base} bottom-3 right-3 border-b border-r`} />
    </>
  )
}

function Header() {
  const time = useClock()
  const letters = 'SEDLOV STUDIO'.split('')

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 px-5 pb-8 pt-5 sm:px-10 sm:pt-7">

      <div className="flex flex-wrap items-start justify-between md:grid md:grid-cols-[1fr_auto_1fr]">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.5 }}
          className="pointer-events-auto order-1 flex flex-col gap-0.5 rounded-2xl border border-ink/80 bg-cream/80 px-3 py-1.5 font-mono text-[10px] backdrop-blur sm:flex-row sm:items-center sm:gap-3 sm:rounded-full sm:text-[11px] md:justify-self-start"
        >
          <span className="flex items-center gap-2">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            OPEN FOR PROJECTS · 2026
          </span>
          <time className="pl-4 tabular-nums text-mute sm:pl-0">{time}</time>
        </motion.div>

        <motion.a
          href={TG_URL}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.5 }}
          className="pointer-events-auto order-2 inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] text-ink transition-colors hover:text-accent md:order-3 md:justify-self-end"
        >
          Telegram ↗
        </motion.a>

        <h1
          aria-label="SEDLOV STUDIO"
          className="order-3 mt-4 flex basis-full justify-center font-display text-[1.7rem] font-extrabold leading-none tracking-tight sm:text-4xl md:order-2 md:mt-0 md:basis-auto md:text-5xl"
        >
          {letters.map((ch, i) => (
            <span key={i} aria-hidden="true" className="inline-block overflow-hidden py-1">
              <motion.span
                className="inline-block"
                initial={{ y: '115%' }}
                animate={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 130, damping: 15, delay: 0.1 + i * 0.05 }}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </motion.span>
            </span>
          ))}
        </h1>
      </div>
    </header>
  )
}

function Captions() {
  return (
    <>
      <p className="pointer-events-none fixed bottom-7 left-9 z-30 hidden font-mono text-[11px] lg:block">
        © 2026 SEDLOV STUDIO
      </p>
      <p className="pointer-events-none fixed bottom-7 right-9 z-30 hidden font-mono text-[11px] text-mute lg:block">
        Колесо · перетаскивание · ← →
      </p>
    </>
  )
}

/* ───────────────── Превью проектов (внутри карточек) ───────────────── */

function BarberArt() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#121212]">
      <motion.img
        src="/barber-preview.png"
        alt="BLADE & CRAFT превью"
        className="w-full max-w-none object-cover object-top"
        initial={{ y: '0%' }}
        animate={{ y: ['0%', '-55%', '0%'] }}
        transition={{
          duration: 18,
          ease: 'easeInOut',
          repeat: Infinity,
          repeatDelay: 1.5,
        }}
      />

      <div className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-white/90 backdrop-blur-md">
        Live ↗
      </div>
    </div>
  )
}


function Shape({ kind, accent, fg }) {
  const wrap = 'relative my-[5%] min-h-0 flex-1'

  if (kind === 'arch')
    return (
      <div className={wrap}>
        <div className="absolute inset-x-[16%] bottom-0 top-0 rounded-t-full" style={{ background: accent }}>
          <div className="absolute inset-x-[24%] bottom-0 top-[16%] rounded-t-full" style={{ background: fg, opacity: 0.14 }} />
        </div>
      </div>
    )

  if (kind === 'circles')
    return (
      <div className={`${wrap} grid place-items-center`}>
        <div className="grid aspect-square h-full max-w-full place-items-center rounded-full" style={{ background: accent }}>
          <div className="grid aspect-square w-[74%] place-items-center rounded-full" style={{ background: fg }}>
            <div className="aspect-square w-[62%] rounded-full" style={{ background: accent, opacity: 0.9 }} />
          </div>
        </div>
      </div>
    )

  if (kind === 'grid') {
    const filled = new Set([1, 8, 9, 15, 16, 17, 22, 26, 27, 28, 33])
    return (
      <div className={`${wrap} grid grid-cols-6 grid-rows-6 gap-[3%]`}>
        {Array.from({ length: 36 }, (_, i) => (
          <span
            key={i}
            style={{ background: filled.has(i) ? accent : fg, opacity: filled.has(i) ? 1 : 0.12 }}
          />
        ))}
      </div>
    )
  }

  if (kind === 'bars')
    return (
      <div className={`${wrap} flex items-end gap-[4%]`}>
        {[30, 55, 40, 75, 95, 60, 80, 45, 25].map((h, i) => (
          <span key={i} className="flex-1 rounded-full" style={{ height: `${h}%`, background: i === 4 ? fg : accent }} />
        ))}
      </div>
    )

  return (
    <div className={wrap}>
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className="absolute rounded-[50%]"
          style={{
            width: '30%',
            height: '46%',
            left: '35%',
            bottom: '50%',
            transformOrigin: '50% 100%',
            transform: `rotate(${n * 60}deg)`,
            background: n % 2 ? fg : accent,
            opacity: n % 2 ? 0.16 : 0.9,
          }}
        />
      ))}
      <span
        className="absolute rounded-full"
        style={{ width: '12%', aspectRatio: '1', left: '44%', top: '50%', transform: 'translateY(-50%)', background: fg }}
      />
    </div>
  )
}

function ConceptArt({ art }) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-[7%]"
      style={{ background: art.bg, color: art.fg }}
    >
      <div className="flex items-center justify-between" style={{ fontSize: '.6em' }}>
        <span className="font-display font-bold tracking-[.14em]">{art.sub.toUpperCase()}</span>
        <span className="font-mono opacity-60">Меню</span>
      </div>
      <Shape kind={art.shape} accent={art.accent} fg={art.fg} />
      <div>
        <h3 className="font-display font-extrabold leading-[1.02] tracking-tight" style={{ fontSize: '1.85em' }}>
          {art.title}
        </h3>
        <span
          className="mt-[.8em] inline-block rounded-full font-semibold"
          style={{ background: art.accent, color: art.bg, fontSize: '.62em', padding: '.7em 1.4em' }}
        >
          {art.cta}
        </span>
      </div>
    </div>
  )
}

/* ───────────────────── Карточка на кольце ─────────────────────

   Геометрия десктопа подогнана по референсу meech213.com (замер углов карточек
   на скриншотах + численная подгонка, средняя ошибка ≈ 8 px на кадре 1852×1000):

   • камера внутри кольца, ближе к его центру: perspective ≈ 0.907·cw, радиус ≈ 2.57·cw,
     ось кольца сдвинута к зрителю на 0.339·cw (смещение камеры от оси ≈ 0.22·R);
   • шаг между карточками 27°, покой — «между» карточками:
     активная — левая-высокая (слот +0.5), справа от неё — низкая (слот −0.5),
     слоты ±1.5 — крупные карточки у краёв, обрезанные экраном;
   • вертикаль — «купол»: центр высоко, края опускаются вниз (translateY);
   • наклон rotateX: у верхних карточек верх ближе к зрителю, у нижних — низ;
   • веер rotateZ: левые карточки — против часовой, правые — по часовой.

   Все числа ниже заданы для cw = 1328 и vh = 1000, дальше масштабируются.
   Мобильная ветка осталась прежней.                                          */

const SLOT = 27 // градусов на карточку (12 карточек = 324°, шов за спиной камеры скрыт)
const REST = SLOT / 2 // покой между карточками (активная — левая-высокая)
const RING_REF = { cw: 1328, vh: 1000 }
const RING_P = 0.907 // perspective = RING_P · cw
const RING_R = 2.570 // radius      = RING_R · cw
const RING_Z = 0.339 // сдвиг оси кольца к зрителю = RING_Z · cw (камера ближе к центру кольца)
const RING_ASPECT = 1.21 // высота / ширина карточки (у референса ≈ 4:5)

const RING_Y = { e0: -600, e2: 330, b: 250, k: 0.55 } // расстановка Клода, но плавный ход без резкого падения
const RING_TILT = { t0: -13.53, t2: 10.79, to: -2.02, tk: 1.51 } // rotateX(s)
const RING_FAN = { f: 61.5, w: 8.0 } // rotateZ(s) = −f·tanh(s / w)

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

// s — позиция на кольце в «слотах» (0 — по центру экрана, + влево, − вправо)
function ringPose(s, yK) {
  const c = clamp(s, -2.3, 2.3)
  const yOff = (RING_Y.e0 + RING_Y.e2 * c * c - RING_Y.b * c * Math.exp(-RING_Y.k * c * c)) * yK
  const tilt = RING_TILT.t0 + RING_TILT.t2 * c * c + RING_TILT.to * Math.tanh(RING_TILT.tk * c)
  const fan = -RING_FAN.f * Math.tanh(c / RING_FAN.w)
  return { yOff, tilt, fan }
}


function RingCard({ i, project, progress, vw, vh, cw, ch, isActive, onPick }) {
  const mobile = vw < 1024 || vw / vh < 1.1
  const radius = mobile ? Math.max(760, vw * 2.0) : cw * RING_R
  const yK = vh / RING_REF.vh

  // Лёгкий индивидуальный перепад по углу (как было)
  const angleOffsets = [0, -0.5, 0.7, -0.4, 0.8, -0.6, 0, -0.5, 0.7, -0.4, 0.8, -0.6]
  const jitter = angleOffsets[i % angleOffsets.length] * (mobile ? 1 : 0.3) // на десктопе почти без разброса — чистая композиция референса

  const angle = useTransform(progress, (v) => {
    if (mobile) return ((i - v) / N) * 360 + jitter
    // десктоп: ближайший слот со знаком (бесшовно для любого N) + сдвиг покоя
    const rel = mod(i - v + N / 2, N) - N / 2
    return rel * SLOT + REST + jitter
  })

  const transform = useTransform(angle, (deg) => {
    const norm = ((((deg + 180) % 360) + 360) % 360) - 180
    if (mobile) {
      const fanTilt = norm * -0.09
      const totalY = -65 + Math.pow((norm + 14) / 38, 2) * 125
      return `translate(-50%, -50%) rotateY(${deg}deg) translateZ(${-radius}px) translateY(${totalY}px) rotateZ(${fanTilt}deg)`
    }
    const { yOff, tilt, fan } = ringPose(norm / SLOT, yK)
    return `translate(-50%, -50%) translateZ(${cw * RING_Z}px) rotateY(${deg}deg) translateZ(${-radius}px) translateY(${yOff}px) rotateX(${tilt}deg) rotateZ(${fan}deg)`
  })

  // Скрываем карточки за спиной / у плоскости камеры (на десктопе камера внутри кольца: за ~100° центр карточки уходит за камеру)
  const limit = mobile ? 135 : 80
  const opacity = useTransform(angle, (deg) => {
    const norm = ((((deg + 180) % 360) + 360) % 360) - 180
    return Math.abs(norm) < limit ? 1 : 0
  })

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label={`${pad((i % PROJECTS.length) + 1)} ${project.name}`}
      aria-current={isActive ? 'true' : undefined}
      onClick={(e) => {
        e.stopPropagation()
        if (project.url) {
          window.open(project.url, '_blank', 'noopener,noreferrer')
        } else {
          onPick(i % PROJECTS.length)
        }
      }}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPick(i % PROJECTS.length)}
      style={{
        transform,
        opacity,
        left: '50%',
        top: mobile ? '38%' : '47%',
        width: cw,
        height: ch,
        fontSize: cw * 0.045,
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
      className={`absolute shadow-[0_24px_60px_-34px_rgba(24,24,27,0.45)] ${
        isActive ? 'cursor-grab' : 'cursor-pointer'
      }`}
    >
      <div className={`h-full w-full ${project.frame ? 'bg-white p-[3.2%]' : ''}`}>
        {project.art === 'barber' ? <BarberArt /> : <ConceptArt art={project.art} />}
      </div>
    </motion.div>
  )
}
/* ───────────────── Информация об активном проекте ───────────────── */

function Info({ project, index, mobile, vw, settle }) {
  const style = mobile
    ? { left: 20, right: 20, top: '58%' }
    : { left: '53%', top: '57%', width: Math.min(vw * 0.27, 440) }

  return (
    <motion.div style={{ ...style, opacity: settle }} aria-live="polite" className="absolute z-20">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={project.id}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        >
          <div className="flex items-baseline justify-between">
            <span className="font-display text-4xl font-extrabold leading-none tracking-tighter lg:text-6xl">
              {pad(index + 1)}
            </span>
            <span className="rounded-full border border-ink/80 px-3 py-0.5 font-mono text-[11px]">
              {project.year}
            </span>
          </div>

          <h2 className="mt-3 font-display text-[1.65rem] font-extrabold leading-[0.98] tracking-tight lg:text-4xl">
            {project.name}
          </h2>

          <ul className="mt-3 flex flex-wrap gap-1.5">
            {project.tags.map((t) => (
              <li
                key={t}
                className="rounded-full border border-ink/20 px-2.5 py-0.5 font-mono text-[10px] text-mute transition-colors hover:border-accent hover:text-accent lg:text-[11px]"
              >
                {t}
              </li>
            ))}
          </ul>

          <p className="mt-3 line-clamp-3 max-w-[38ch] text-[13px] leading-relaxed text-mute lg:text-sm">
            {project.desc}
          </p>

          <div className="mt-4">
            {project.url ? (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-semibold text-cream transition-colors duration-300 hover:bg-accent lg:h-12 lg:px-6 lg:text-sm"
              >
                Открыть живой сайт
                <span className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                  ↗
                </span>
              </a>
            ) : (
              <span className="inline-flex h-11 items-center rounded-full border border-dashed border-ink/30 px-5 text-[13px] text-mute lg:h-12 lg:text-sm">
                Демо-концепт · сайт в разработке
              </span>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

/* ───────────────────── Нижняя плавающая панель ───────────────────── */

function Dock({ active, onPrev, onNext }) {
  const p = PROJECTS[active]
  const arrow =
    'hidden size-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-ink hover:text-cream sm:grid'

  return (
    <motion.nav
      aria-label="Навигация по кейсам"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 110, damping: 16, delay: 1.1 }}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-ink/80 bg-cream/70 p-1.5 pl-2 shadow-[0_10px_40px_-12px_rgba(24,24,27,0.35)] backdrop-blur-xl sm:gap-2">
        <button type="button" aria-label="Предыдущий проект" onClick={onPrev} className={arrow}>
          <ChevronLeft className="size-5" />
        </button>

        <button
          type="button"
          aria-label="Следующий проект"
          onClick={onNext}
          className="flex w-[7rem] items-center gap-2 rounded-full py-1 pl-2 text-left font-mono text-[10px] sm:w-[11.5rem] sm:text-[11px]"
        >
          <span className="size-1.5 shrink-0 rounded-full bg-accent" />
          <span className="flex min-w-0 flex-col leading-tight sm:flex-row sm:gap-1.5">
            <span>{pad(active + 1)}</span>
            <span className="hidden sm:inline">·</span>
            <span className="truncate">{p.name}</span>
          </span>
        </button>

        <button type="button" aria-label="Следующий проект" onClick={onNext} className={arrow}>
          <ChevronRight className="size-5" />
        </button>

        <a
          href={TG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-ink px-4 text-[13px] font-semibold text-cream transition-colors duration-300 hover:bg-accent active:scale-[0.97] sm:px-6 sm:text-sm"
        >
          <Send className="size-4" strokeWidth={2} />
          Написать в Telegram
          <span className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
            ↗
          </span>
        </a>
      </div>
    </motion.nav>
  )
}

/* ─────────────────── Галерея: кольцо + управление ─────────────────── */

function Gallery() {
  const { vw, vh, mobile } = useViewport()
  const reduce = useReducedMotion()

  const target = useMotionValue(reduce ? 0 : -1.4)
  const progress = useSpring(
    target,
    reduce ? { stiffness: 400, damping: 50 } : { stiffness: 90, damping: 26, mass: 0.9 },
  )
  const settle = useTransform(progress, (v) => 1 - Math.min(1, Math.abs(v - Math.round(v)) * 2.4))

  const [active, setActive] = useState(0)
  const introDone = useRef(!!reduce)
  const drag = useRef({ moved: 0, v: 0, lastX: 0, lastY: 0, lastT: 0 })
  const wheel = useRef({ timer: 0, active: false, start: 0 })

  const K = mobile ? KF_MOBILE : KF_DESKTOP
  // десктоп: размер как на референсе (3–4 крупные карточки, воздух между ними)
  const cw = mobile ? Math.min(vw * 1.38, vh * 0.78) : Math.min(vw * 0.717, vh * 1.328)

  const ch = cw * (mobile ? 1.4 : RING_ASPECT)

  // Вступление: кольцо «заезжает» на место
  useEffect(() => {
    if (reduce) return undefined
    const t1 = setTimeout(() => target.set(0), 250)
    const t2 = setTimeout(() => {
      introDone.current = true
      setActive(mod(Math.round(progress.get())))
    }, 1500)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [reduce, target, progress])

  useMotionValueEvent(progress, 'change', (v) => {
    if (!introDone.current) return
    const a = mod(Math.round(v))
    setActive((prev) => (prev === a ? prev : a))
  })

  const step = (d) => target.set(Math.round(target.get()) + d)

  const pick = (i) => {
    if (drag.current.moved > 6) return
    const cur = Math.round(target.get())
    const d = mod(i - cur + N / 2, N) - N / 2
    if (d !== 0) target.set(cur + d)
  }

   // Колесо мыши / трекпад — непрерывное шёлковое скольжение по кругу
  useEffect(() => {
    const onWheel = (e) => {
      e.preventDefault()
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      target.set(target.get() + d * 0.0016)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [target])
  // Клавиатура
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') step(1)
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])

  // Перетаскивание (мышь и палец)
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const d = drag.current
    d.moved = 0
    d.v = 0
    d.lastX = e.clientX
    d.lastY = e.clientY
    d.lastT = performance.now()
    const unit = mobile ? Math.max(300, vw * 0.3) : cw * 0.38 // ≈ шаг между карточками на экране

    const move = (ev) => {
      const now = performance.now()
      const dx = ev.clientX - d.lastX
      const dy = ev.clientY - d.lastY
      const delta = -(dx + dy * 0.8) / unit
      d.moved += Math.abs(dx) + Math.abs(dy)
      if (d.moved > 6) target.set(target.get() + delta)
      const dt = Math.max(1, now - d.lastT)
      d.v = d.v * 0.6 + (delta / dt) * 0.4
      d.lastX = ev.clientX
      d.lastY = ev.clientY
      d.lastT = now
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      if (d.moved > 6) {
        const fling = Math.max(-1, Math.min(1, d.v * 260))
        target.set(Math.round(target.get() + fling))
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  return (
    <>
      <div
        onPointerDown={onPointerDown}
        style={{
          perspective: mobile ? 550 : cw * RING_P,
          transformStyle: 'preserve-3d',
        }}
        className="absolute inset-0 z-0 touch-none select-none overflow-hidden"
      >
        {RING_ITEMS.map((project, i) => (
          <RingCard
            key={`${project.id}-${i}-${vw}-${vh}`}
            i={i}
            project={project}
            progress={progress}
            vw={vw}
            vh={vh}
            cw={cw}
            ch={ch}
            isActive={active === i % PROJECTS.length}
            onPick={pick}
          />
        ))}
      </div>
<Dock active={mod(active, PROJECTS.length)} onPrev={() => step(-1)} onNext={() => step(1)} />
    </>
  )
}

/* ─────────────────────────── App ─────────────────────────── */

export default function App() {
  return (
    <div className="relative z-10 h-svh overflow-hidden">
      <Corners />
      <Header />
      <Gallery />
      <Captions />
    </div>
  )
}
