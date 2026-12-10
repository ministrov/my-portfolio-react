import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useReducedMotion } from 'motion/react';
import useMediaQuery from '../../hooks/useMediaQuery';
import { getShowcaseState, getSegmentScrollTop } from './showcasePosition';

/**
 * Где вместо липкой витрины рендерится свайп-лента: планшеты и телефоны
 * (≤ 1024 px) и любые экраны без наведения (тач) — там липкая витрина
 * занимала N экранов прокрутки и прятала хедер.
 */
const TOUCH_LAYOUT_QUERY = '(max-width: 1024px), (hover: none)';

/**
 * Класс на `<body>`, пока секция закреплена (`position: sticky` реально
 * прижата к верху вьюпорта). Секция рендерится на весь экран без отступа под
 * фикс-хедер (см. JSDoc StickyShowcase), поэтому хедер в это время визуально
 * перекрыт содержимым секции — сам по себе класс скрывает его через
 * `visibility: hidden` (см. style.css), а не оставляет просто перекрытым по
 * z-index: иначе его ссылки остались бы фокусируемыми по Tab, будучи
 * невидимыми — та же ловушка, которую фиксили для неактивных карточек.
 */
const HEADER_HIDDEN_CLASS = 'sticky-showcase-pinned';

/**
 * Параметры хука липкой витрины.
 * @typedef {Object} UseStickyShowcaseOptions
 * @property {number} count - Количество проектов в витрине.
 */

/**
 * Скролл-логика липкой витрины: три `ref` на DOM, rAF-троттлинг скролла и
 * ресайза, состояние активного индекса и пина, класс на `<body>`, скрывающий
 * хедер, и переход к отрезку по клику на точку.
 *
 * Живёт рядом с компонентом, а не в общих `hooks/`: это поведение одного
 * `StickyShowcase`. Чистая математика вынесена в `showcasePosition`, так что
 * сам хук отвечает только за DOM, подписки и состояние.
 *
 * @param {UseStickyShowcaseOptions} options - Параметры витрины.
 * @returns {{ wrapperRef: React.RefObject, viewportRef: React.RefObject,
 *   stageRef: React.RefObject, activeIndex: number, isPinned: boolean,
 *   isHeaderHidden: boolean, prefersReducedMotion: boolean,
 *   isTouchLayout: boolean, scrollToSegment: (index: number) => void }}
 *   Ref-ы, состояние и обработчик перехода к отрезку.
 */
const useStickyShowcase = ({ count }) => {
  const prefersReducedMotion = useReducedMotion();
  const isTouchLayout = useMediaQuery(TOUCH_LAYOUT_QUERY);
  const wrapperRef = useRef(null);
  const viewportRef = useRef(null);
  const stageRef = useRef(null);
  const rafRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPinned, setIsPinned] = useState(false);

  /**
   * Пишет непрерывный индекс прокрутки прямо в CSS-переменную на `stage`
   * (минуя React state), откуда его читают формулы `opacity` в style.css —
   * see `--continuous-index` там же. В отличие от `activeIndex` (меняется
   * лишь раз на сегмент и обязан быть React state, раз от него зависит
   * рендер текста/ссылки), continuous-значение обновляется на каждом кадре
   * скролла; проведение его через setState гоняло бы полный ре-рендер и
   * реконсиляцию карточек+инфоблока по 60 раз в секунду.
   */
  const setContinuousIndexVar = useCallback((value) => {
    stageRef.current?.style.setProperty('--continuous-index', value);
  }, []);

  const recalc = useCallback(() => {
    const wrapper = wrapperRef.current;
    const viewport = viewportRef.current;
    if (!wrapper || !viewport) return;

    const {
      continuousIndex,
      activeIndex: nextActiveIndex,
      isPinned: nextPinned,
    } = getShowcaseState({
      wrapperTop: wrapper.getBoundingClientRect().top,
      wrapperHeight: wrapper.offsetHeight,
      viewportHeight: viewport.offsetHeight,
      count,
    });

    setContinuousIndexVar(continuousIndex);
    setIsPinned(nextPinned);
    setActiveIndex((prev) =>
      prev === nextActiveIndex ? prev : nextActiveIndex
    );
  }, [count, setContinuousIndexVar]);

  /**
   * Хедер прячется, только пока закреплена именно липкая ветка. Одного
   * `isPinned` мало: при смене ветки компонент не размонтируется, а слушатель
   * скролла снимается, так что `isPinned` застывает в последнем значении — при
   * повороте планшета в момент закрепления класс остался бы и над лентой.
   */
  const isHeaderHidden = isPinned && !isTouchLayout;

  /**
   * Синхронизирует класс, скрывающий хедер, с {@link isHeaderHidden} —
   * отдельно от измерения скролла в {@link recalc}, чтобы добавление и
   * удаление класса были симметричны по построению (одна и та же функция
   * эффекта, а не разнесённые по разным колбэкам add/remove).
   */
  useEffect(() => {
    document.body.classList.toggle(HEADER_HIDDEN_CLASS, isHeaderHidden);
    return () => {
      document.body.classList.remove(HEADER_HIDDEN_CLASS);
    };
  }, [isHeaderHidden]);

  useLayoutEffect(() => {
    if (prefersReducedMotion || isTouchLayout || count < 2) return undefined;

    const handleScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        recalc();
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      // StrictMode запускает эффект дважды подряд (mount → cleanup → mount);
      // без сброса в null отменённый здесь id остаётся «висеть» в rafRef, и
      // handleScroll после повторного mount навсегда молча выходит по своей
      // же проверке `rafRef.current !== null`, ни разу не планируя новый кадр.
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [prefersReducedMotion, isTouchLayout, count, recalc]);

  const scrollToSegment = useCallback(
    (index) => {
      const wrapper = wrapperRef.current;
      const viewport = viewportRef.current;
      if (!wrapper || !viewport || count < 2) return;

      const target = getSegmentScrollTop({
        wrapperTop: wrapper.getBoundingClientRect().top + window.scrollY,
        wrapperHeight: wrapper.offsetHeight,
        viewportHeight: viewport.offsetHeight,
        count,
        index,
      });

      window.scrollTo({
        top: target,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [count, prefersReducedMotion]
  );

  return {
    wrapperRef,
    viewportRef,
    stageRef,
    activeIndex,
    isPinned,
    isHeaderHidden,
    prefersReducedMotion,
    isTouchLayout,
    scrollToSegment,
  };
};

export default useStickyShowcase;
