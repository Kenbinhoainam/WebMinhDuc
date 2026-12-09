import {createContext, useContext, useEffect, useMemo, useRef, type CSSProperties, type ReactNode} from 'react';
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
  // Focus unlocks focused node + ancestor reveal frames; hash anchors and Ctrl+F also unlock non-#main descendants.
  const unlockTarget = (target: EventTarget | null, includeDescendants = false) => {
    if (!(target instanceof HTMLElement)) return;
    if (target.matches('[data-reveal]')) {
      focusLocked.add(target);
      reveal(target);
    }
    if (includeDescendants && target.id !== 'main') {
      target.querySelectorAll<HTMLElement>('[data-reveal]').forEach(child => {
        focusLocked.add(child);
        reveal(child);
      });
    }
    let ancestor = target.parentElement?.closest<HTMLElement>('[data-reveal]') ?? null;
    while (ancestor) {
      focusLocked.add(ancestor);
      reveal(ancestor);
      ancestor = ancestor.parentElement?.closest<HTMLElement>('[data-reveal]') ?? null;
    }
  };
  const focus = (event: FocusEvent) => unlockTarget(event.target, false);
  const beforeMatch = (event: Event) => unlockTarget(event.target, true);
  const unlockHash = () => {
    const raw = window.location.hash;
    if (!raw || raw.length < 2) return;
    let id = raw.slice(1);
    try { id = decodeURIComponent(id); } catch { /* ignore malformed escape */ }
    const node = document.getElementById(id);
    if (node) unlockTarget(node, true);
  };
  const setup = () => {
    disconnect();
    if (preference.matches) { restore(); return; }
    try {
      const currentGeneration = generation;
      const exitBaseline = new WeakSet<Element>();
      // Pixel margins align desktop and mobile reveal activation with HR2B AOS offset:100 while preserving >=64px hysteresis against flicker.
      const height = window.innerHeight;
      const offsetPx = 100;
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
  document.addEventListener('beforematch', beforeMatch);
  window.addEventListener('hashchange', unlockHash);
  window.addEventListener('resize', resize);
  preference.addEventListener('change', preferenceChange);
  setup();
  unlockHash();
  return () => {
    if (resizeTimer !== undefined) window.clearTimeout(resizeTimer);
    document.removeEventListener('focusin', focus);
    document.removeEventListener('beforematch', beforeMatch);
    window.removeEventListener('hashchange', unlockHash);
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
type NumberSubscriber = (elapsed: number | null, indexMap: WeakMap<Element, number>, count: number) => void;
type NumberGroupContext = {
  duration: number;
  delayMs: number;
  easing: NumberEasing;
  staggerMs: number;
  subscribe: (subscriber: NumberSubscriber) => () => void;
};

const emptyIndexMap = new WeakMap<Element, number>();
const defaultNumberContext: NumberGroupContext = {
  duration: 320,
  delayMs: 0,
  easing: 'cubic-out',
  staggerMs: 0,
  subscribe: () => () => {},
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
  // Ref-driven DOM subscription updates digits directly without React re-render overhead.
  const subscribersRef = useRef(new Set<NumberSubscriber>());
  const latestRef = useRef<{elapsed: number | null; indexMap: WeakMap<Element, number>; count: number}>({
    elapsed: null,
    indexMap: emptyIndexMap,
    count: 1,
  });
  const subscribe = useMemo(() => (subscriber: NumberSubscriber) => {
    subscribersRef.current.add(subscriber);
    const current = latestRef.current;
    subscriber(current.elapsed, current.indexMap, current.count);
    return () => {
      subscribersRef.current.delete(subscriber);
    };
  }, []);

  useEffect(() => {
    const element = ref.current;
    let activeMap = emptyIndexMap;
    let activeCount = 1;
    const emit = (nextElapsed: number | null) => {
      latestRef.current = {elapsed: nextElapsed, indexMap: activeMap, count: activeCount};
      subscribersRef.current.forEach(subscriber => subscriber(nextElapsed, activeMap, activeCount));
    };
    emit(null);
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
          emit(null);
        } else {
          emit(elapsed);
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
      emit(null);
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
        emit(null);
        return;
      }
      running = true;
      emit(0);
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
      emit(null);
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
      activeMap = emptyIndexMap;
      activeCount = 1;
      emit(null);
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
      activeMap = emptyIndexMap;
      activeCount = 1;
      emit(null);
    };
  }, [total, cappedDelay, easing, cappedStagger, trigger]);

  const contextValue = useMemo<NumberGroupContext>(() => ({
    duration: total,
    delayMs: cappedDelay,
    easing,
    staggerMs: cappedStagger,
    subscribe,
  }), [total, cappedDelay, easing, cappedStagger, subscribe]);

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
  const {duration, delayMs, easing, staggerMs, subscribe} = useContext(numberContext);
  const locale = useLocale();
  const ref = useRef<HTMLSpanElement>(null);
  const digitRef = useRef<HTMLSpanElement>(null);
  const finalFormatted = formatLocalizedNumber(locale, value, pad);
  const lastDisplayRef = useRef<number>(Number.NaN);

  useEffect(() => {
    lastDisplayRef.current = Number.NaN;
    return subscribe((elapsed, indexMap, count) => {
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
      if (display === lastDisplayRef.current) return;
      lastDisplayRef.current = display;
      if (digitRef.current) {
        digitRef.current.textContent = display === value ? finalFormatted : formatLocalizedNumber(locale, display, pad);
      }
    });
  }, [value, pad, locale, finalFormatted, duration, delayMs, easing, staggerMs, subscribe]);

  return <span ref={ref} data-count-to={value}>
    <span className="motion-sr-only">{finalFormatted}{suffix}</span>
    <span aria-hidden="true"><span ref={digitRef}>{finalFormatted}</span>{suffix ? (superscriptSuffix ? <sup>{suffix}</sup> : suffix) : null}</span>
  </span>;
}
