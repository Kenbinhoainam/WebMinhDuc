import {createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode} from 'react';
import {useLocation} from 'react-router-dom';
import {useLocale, languageTags, type Locale} from './i18n';
import './motion.css';

/** Observe the stable outer box. left/right name the starting side; zoom-right matches AOS zoom-in-right (from left). */
export function RevealFrame({children, effect = 'up', delay, delayMs, className, contentClassName}: {
  children: ReactNode;
  effect?: 'left' | 'right' | 'up' | 'zoom' | 'zoom-right' | 'media';
  delay?: 0 | 1 | 2 | 3 | 4 | 5 | 400 | 600 | 800;
  delayMs?: number;
  className?: string;
  contentClassName?: string;
}) {
  // Preserve calibrated HR2B AOS delays cleanly bounded to 0..900ms.
  const explicitDelay = delayMs !== undefined && Number.isFinite(delayMs) && delayMs >= 0
    ? Math.min(900, Math.round(delayMs))
    : undefined;
  const style = explicitDelay === undefined ? undefined : {'--reveal-delay': `${explicitDelay}ms`} as CSSProperties;
  return <div className={className} style={style} data-reveal={effect} data-reveal-delay={delay} data-reveal-delay-ms={explicitDelay} data-reveal-frame="">
    <div className={['motion-content', contentClassName].filter(Boolean).join(' ')}>{children}</div>
  </div>;
}

/** Progressively enhance marked content; failures and unenhanced HTML remain visible. */
export function startReveals(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof IntersectionObserver === 'undefined' || !window.matchMedia) return () => {};
  let preference: MediaQueryList;
  try {
    preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!preference?.addEventListener || !preference.removeEventListener) return () => {};
  } catch { return () => {}; }
  let entrance: IntersectionObserver | undefined;
  let exit: IntersectionObserver | undefined;
  let mutations: MutationObserver | undefined;
  let resizeTimer: number | undefined;
  let generation = 0;
  const observed = new Set<HTMLElement>();
  const entered = new WeakSet<HTMLElement>();
  const focusLocked = new WeakSet<HTMLElement>();

  const disconnect = () => {
    generation++;
    entrance?.disconnect();
    exit?.disconnect();
    mutations?.disconnect();
    entrance = undefined;
    exit = undefined;
    mutations = undefined;
  };
  const restore = () => {
    disconnect();
    observed.forEach(element => { element.classList.add('motion-released'); element.classList.remove('motion-pending'); });
    observed.clear();
  };
  const reveal = (element: HTMLElement) => {
    element.classList.remove('motion-pending');
    element.classList.add('motion-visible');
  };
  // Focus locks all marked ancestors visible for the lifetime of this controller.
  const focus = (event: FocusEvent) => {
    let element = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>('[data-reveal]') : null;
    while (element) {
      focusLocked.add(element);
      reveal(element);
      element = element.parentElement?.closest<HTMLElement>('[data-reveal]') ?? null;
    }
  };
  const setup = () => {
    disconnect();
    if (preference.matches) { restore(); return; }
    try {
      const currentGeneration = generation;
      const exitBaseline = new WeakSet<Element>();
      // Pixel margins align desktop reveal activation with HR2B AOS offset:100 while preserving >=64px hysteresis against flicker.
      const height = window.innerHeight;
      const offsetPx = window.innerWidth < 768 ? 56 : 100;
      const exitLine = Math.max(1, height - 24);
      const entranceLine = Math.max(1, Math.min(exitLine - 64, height - offsetPx));
      entrance = new IntersectionObserver(entries => entries.forEach(entry => {
        if (generation !== currentGeneration || !entry.isIntersecting || !observed.has(entry.target as HTMLElement)) return;
        const element = entry.target as HTMLElement;
        entered.add(element);
        reveal(element);
      }), {threshold: 0, rootMargin: `0px 0px -${height - entranceLine}px 0px`});
      exit = new IntersectionObserver(entries => entries.forEach(entry => {
        if (generation !== currentGeneration) return;
        const element = entry.target as HTMLElement;
        // Initial observer delivery establishes a baseline, especially after resize.
        if (!exitBaseline.has(element)) { exitBaseline.add(element); return; }
        const bounds = entry.boundingClientRect;
        const boundary = entry.rootBounds?.bottom ?? exitLine;
        // Only reverse-scroll exits below the line may reset an entered block.
        if (!entry.isIntersecting && observed.has(element) && entered.has(element) && !focusLocked.has(element) &&
            bounds.top >= boundary && bounds.right > 0 && bounds.left < window.innerWidth) {
          element.classList.remove('motion-visible');
          element.classList.add('motion-pending');
        }
      }), {threshold: 0, rootMargin: `0px 0px -${height - exitLine}px 0px`});
      const register = (root: ParentNode) => {
        const elements = root instanceof HTMLElement && root.matches('[data-reveal]')
          ? [root, ...root.querySelectorAll<HTMLElement>('[data-reveal]')]
          : Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
        const candidates = elements.filter(element => !observed.has(element));
        const positions = candidates.map(element => element.getBoundingClientRect().top);
        candidates.forEach((element, index) => {
          element.classList.remove('motion-released');
          if (element.contains(document.activeElement)) {
            focusLocked.add(element);
            reveal(element);
          } else if (!element.classList.contains('motion-visible')) {
            if (positions[index] < window.innerHeight) reveal(element);
            else element.classList.add('motion-pending');
          }
          observed.add(element);
          entrance!.observe(element);
          exit!.observe(element);
        });
      };
      // A resize rebinds observers without changing existing classes or focus locks.
      observed.forEach(element => {
        if (!element.isConnected) {
          element.classList.remove('motion-pending');
          observed.delete(element);
          entered.delete(element);
          focusLocked.delete(element);
        }
      });
      // Keep the full set intact while rebinding, so any failure restores every target.
      observed.forEach(element => { entrance!.observe(element); exit!.observe(element); });
      register(document);
      if (typeof MutationObserver !== 'undefined') {
        mutations = new MutationObserver(records => {
          observed.forEach(element => {
            if (!element.isConnected) {
              entrance?.unobserve(element);
              exit?.unobserve(element);
              element.classList.remove('motion-pending');
              observed.delete(element);
              entered.delete(element);
              focusLocked.delete(element);
            }
          });
          try {
            records.forEach(record => record.addedNodes.forEach(node => {
              if (node instanceof HTMLElement && node.isConnected) register(node);
            }));
          } catch { restore(); }
        });
        mutations.observe(document.body, {childList: true, subtree: true});
      }
    } catch { restore(); }
  };
  const preferenceChange = () => setup();
  const resize = () => {
    if (resizeTimer !== undefined) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => { resizeTimer = undefined; if (!preference.matches) setup(); }, 100);
  };
  document.addEventListener('focusin', focus);
  window.addEventListener('resize', resize);
  preference.addEventListener('change', preferenceChange);
  setup();
  return () => {
    if (resizeTimer !== undefined) window.clearTimeout(resizeTimer);
    document.removeEventListener('focusin', focus);
    window.removeEventListener('resize', resize);
    preference.removeEventListener('change', preferenceChange);
    restore();
  };
}

export function MotionController() {
  const {pathname, search, hash} = useLocation();
  useEffect(() => startReveals(), [pathname, search, hash]);
  return null;
}

type NumberEasing = 'cubic-out' | 'expo-out';
type NumberTrigger = 'center' | 'bottom';
type NumberGroupContext = {
  elapsed: number | null;
  duration: number;
  delayMs: number;
  easing: NumberEasing;
  staggerMs: number;
  indexMap: WeakMap<Element, number>;
  count: number;
};

const emptyIndexMap = new WeakMap<Element, number>();
const defaultNumberContext: NumberGroupContext = {
  elapsed: null,
  duration: 320,
  delayMs: 0,
  easing: 'cubic-out',
  staggerMs: 0,
  indexMap: emptyIndexMap,
  count: 1,
};
const numberContext = createContext<NumberGroupContext>(defaultNumberContext);

type FormatterEntry = {base: Intl.NumberFormat; padded: Map<number, Intl.NumberFormat>};
const numberFormatters = Object.fromEntries(
  Object.entries(languageTags).map(([locale, tag]) => [
    locale,
    {base: new Intl.NumberFormat(tag), padded: new Map<number, Intl.NumberFormat>()} satisfies FormatterEntry,
  ]),
) as Record<Locale, FormatterEntry>;

function formatLocalizedNumber(locale: Locale, value: number, pad?: number): string {
  const entry = numberFormatters[locale];
  if (!pad || pad <= 1) return entry.base.format(value);
  let formatter = entry.padded.get(pad);
  if (!formatter) {
    formatter = new Intl.NumberFormat(languageTags[locale], {minimumIntegerDigits: pad});
    entry.padded.set(pad, formatter);
  }
  return formatter.format(value);
}

/** One stable block, one clock: a new pass begins only after the whole block leaves. */
export function AnimatedNumberGroup({
  children,
  className,
  duration = 320,
  delayMs = 0,
  easing = 'cubic-out',
  staggerMs = 0,
  trigger,
  'aria-label': label,
}: {
  children: ReactNode;
  className?: string;
  duration?: number;
  delayMs?: number;
  easing?: NumberEasing;
  staggerMs?: number;
  trigger?: NumberTrigger;
  'aria-label': string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const total = Number.isFinite(duration) ? Math.max(0, duration) : 320;
  const cappedDelay = Number.isFinite(delayMs) ? Math.min(900, Math.max(0, Math.round(delayMs))) : 0;
  const cappedStagger = Number.isFinite(staggerMs) ? Math.min(900, Math.max(0, staggerMs)) : 0;
  // Server-rendered and unenhanced content always contains the final values.
  const [runState, setRunState] = useState<{elapsed: number | null; indexMap: WeakMap<Element, number>; count: number}>({
    elapsed: null,
    indexMap: emptyIndexMap,
    count: 1,
  });

  useEffect(() => {
    setRunState({elapsed: null, indexMap: emptyIndexMap, count: 1});
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined' || !window.matchMedia || typeof requestAnimationFrame === 'undefined' || typeof cancelAnimationFrame === 'undefined') return;
    let preference: MediaQueryList;
    try {
      preference = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (!preference || typeof preference.addEventListener !== 'function' || typeof preference.removeEventListener !== 'function') return;
    } catch { return; }
    if (total === 0) return;

    const edge = 8;
    let frame = 0, generation = 0, elapsed = 0;
    let last: number | null = null;
    let disposed = false, armed = true, running = false;
    let entrance: IntersectionObserver | undefined, exit: IntersectionObserver | undefined;
    let activeMap = emptyIndexMap;
    let activeCount = 1;

    const outside = (bounds: DOMRectReadOnly) => bounds.bottom <= -edge || bounds.top >= window.innerHeight + edge;
    const fitsViewport = (bounds: DOMRectReadOnly) => bounds.height <= window.innerHeight;
    const inside = (bounds: DOMRectReadOnly) => {
      if (bounds.right <= 0 || bounds.left >= window.innerWidth) return false;
      if (trigger === 'bottom') {
        if (fitsViewport(bounds)) {
          return bounds.top >= -2 && bounds.bottom <= window.innerHeight + 2;
        }
        const visibleY = Math.max(0, Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0));
        return visibleY / Math.max(1, window.innerHeight) >= 0.6;
      }
      if (trigger === 'center') {
        return bounds.bottom > window.innerHeight * 0.25 && bounds.top < window.innerHeight * 0.75;
      }
      return bounds.bottom > edge && bounds.top < window.innerHeight - edge;
    };
    const canEnter = (entry: IntersectionObserverEntry) => {
      if (!entry.isIntersecting) return false;
      if (trigger === 'bottom') {
        const bounds = entry.boundingClientRect;
        if (typeof entry.intersectionRatio === 'number' && !Number.isNaN(entry.intersectionRatio)) {
          const needed = fitsViewport(bounds) ? 0.92 : 0.6;
          return entry.intersectionRatio >= needed || inside(bounds);
        }
        return inside(bounds);
      }
      return true;
    };
    const stop = () => {
      generation++;
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
    };
    const resume = () => {
      if (disposed || frame || !running || document.hidden || preference.matches) return;
      const currentGeneration = generation;
      const maxDelay = activeCount > 1 ? cappedStagger : 0;
      const totalRun = cappedDelay + total + maxDelay;
      const tick = (now: number) => {
        if (disposed || generation !== currentGeneration || !running || document.hidden || preference.matches) return;
        frame = 0;
        if (last !== null) elapsed += Math.max(0, now - last);
        last = now;
        if (elapsed >= totalRun) {
          running = false;
          setRunState(prev => ({...prev, elapsed: null}));
        } else {
          setRunState({elapsed, indexMap: activeMap, count: activeCount});
          frame = requestAnimationFrame(tick);
        }
      };
      frame = requestAnimationFrame(tick);
    };
    const rearm = () => {
      if (armed || disposed) return;
      stop();
      armed = true;
      running = false;
      elapsed = 0;
      // Preserve final values while offscreen so fast scroll, anchor jumps, or full-page views never stick at 0+.
      setRunState(prev => ({...prev, elapsed: null}));
    };
    const enter = () => {
      if (!armed || disposed) return;
      armed = false;
      elapsed = 0;
      const targets = element.querySelectorAll('[data-count-to]');
      const map = new WeakMap<Element, number>();
      targets.forEach((node, index) => map.set(node, index));
      activeMap = map;
      activeCount = Math.max(1, targets.length);
      if (preference.matches) {
        running = false;
        setRunState({elapsed: null, indexMap: activeMap, count: activeCount});
        return;
      }
      running = true;
      setRunState({elapsed: 0, indexMap: activeMap, count: activeCount});
      resume();
    };
    const visibility = () => {
      if (disposed) return;
      if (document.hidden) { stop(); return; }
      const bounds = element.getBoundingClientRect();
      if (outside(bounds)) rearm();
      else if (inside(bounds)) enter();
      resume();
    };
    const preferenceChange = () => {
      if (disposed) return;
      stop();
      running = false;
      elapsed = 0;
      // Changing the preference must not reset a block the reader can still see.
      armed = outside(element.getBoundingClientRect());
      setRunState(prev => ({...prev, elapsed: null}));
    };
    try {
      // Separate inner/outer boundaries absorb tiny edge crossings. Neither
      // individual cards nor the mobile second row can restart this clock.
      const entranceOptions: IntersectionObserverInit =
        trigger === 'bottom'
          ? {threshold: [0, 0.6, 0.92, 1], rootMargin: '0px'}
          : trigger === 'center'
            ? {threshold: 0, rootMargin: '-25% 0px -25% 0px'}
            : {threshold: 0, rootMargin: `-${edge}px 0px -${edge}px 0px`};
      entrance = new IntersectionObserver(entries => {
        if (disposed) return;
        for (const entry of entries) if (canEnter(entry)) enter();
      }, entranceOptions);
      exit = new IntersectionObserver(entries => {
        if (disposed) return;
        for (const entry of entries) if (!entry.isIntersecting && outside(entry.boundingClientRect)) rearm();
      }, {threshold: 0, rootMargin: `${edge}px 0px ${edge}px 0px`});
      entrance.observe(element);
      exit.observe(element);
    } catch {
      disposed = true;
      stop();
      entrance?.disconnect();
      exit?.disconnect();
      setRunState({elapsed: null, indexMap: emptyIndexMap, count: 1});
      return;
    }
    document.addEventListener('visibilitychange', visibility);
    preference.addEventListener('change', preferenceChange);
    // Keep offscreen metrics at final readable values; initially visible blocks animate immediately.
    if (inside(element.getBoundingClientRect())) enter();
    return () => {
      disposed = true;
      stop();
      entrance?.disconnect();
      exit?.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      preference.removeEventListener('change', preferenceChange);
    };
  }, [total, cappedDelay, easing, cappedStagger, trigger]);

  const contextValue = useMemo<NumberGroupContext>(() => ({
    elapsed: runState.elapsed,
    duration: total,
    delayMs: cappedDelay,
    easing,
    staggerMs: cappedStagger,
    indexMap: runState.indexMap,
    count: runState.count,
  }), [runState, total, cappedDelay, easing, cappedStagger]);

  return <numberContext.Provider value={contextValue}>
    <div ref={ref} className={className} role="group" aria-label={label} data-count-group="">{children}</div>
  </numberContext.Provider>;
}

/** The final value stays available to assistive technology throughout the run. */
export function AnimatedNumber({
  value,
  suffix = '',
  pad,
  superscriptSuffix = false,
}: {
  value: number;
  suffix?: string;
  pad?: number;
  superscriptSuffix?: boolean;
}) {
  const {elapsed, duration, delayMs, easing, staggerMs, indexMap, count} = useContext(numberContext);
  const locale = useLocale();
  const ref = useRef<HTMLSpanElement>(null);
  // Truncation keeps final integers reserved for the last frame of each number.
  let display = value;
  if (elapsed !== null) {
    const index = ref.current ? (indexMap.get(ref.current) ?? 0) : 0;
    const itemDelay = count > 1 && staggerMs > 0 ? Math.round((staggerMs * index) / (count - 1)) : 0;
    const localElapsed = Math.max(0, elapsed - delayMs - itemDelay);
    const position = duration > 0 ? Math.min(localElapsed / duration, 1) : 1;
    const eased = position >= 1
      ? 1
      : easing === 'expo-out'
        ? Math.min(1 - Number.EPSILON, 1 - Math.pow(2, -10 * position))
        : Math.min(1 - Number.EPSILON, 1 - Math.pow(1 - position, 3));
    display = eased >= 1 ? value : Math.trunc(value * eased);
  }
  const finalFormatted = formatLocalizedNumber(locale, value, pad);
  const displayFormatted = formatLocalizedNumber(locale, display, pad);
  return <span ref={ref} data-count-to={value}>
    <span className="motion-sr-only">{finalFormatted}{suffix}</span>
    <span aria-hidden="true">{displayFormatted}{suffix ? (superscriptSuffix ? <sup>{suffix}</sup> : suffix) : null}</span>
  </span>;
}
