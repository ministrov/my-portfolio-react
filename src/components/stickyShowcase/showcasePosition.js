/**
 * Чистый расчёт положения липкой витрины `StickyShowcase` — без DOM и React.
 *
 * Геометрия обёртки и вьюпорта приходит сюда числами, поэтому формулы
 * проверяются обычными тестами: чтение DOM, `requestAnimationFrame` и
 * слушатели скролла живут в `useStickyShowcase`.
 */

/**
 * Ограничивает значение отрезком [min, max].
 * @param {number} value - Исходное значение.
 * @param {number} min - Нижняя граница.
 * @param {number} max - Верхняя граница.
 * @returns {number} Значение внутри отрезка.
 */
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Геометрия витрины для расчёта положения.
 * @typedef {Object} ShowcaseGeometry
 * @property {number} wrapperTop - `getBoundingClientRect().top` обёртки:
 *   положение относительно вьюпорта, отрицательное, когда обёртка ушла вверх.
 * @property {number} wrapperHeight - Высота высокой обёртки (`offsetHeight`).
 * @property {number} viewportHeight - Высота липкого вьюпорта (`offsetHeight`).
 * @property {number} count - Количество проектов в витрине.
 */

/**
 * Состояние витрины в текущей точке прокрутки.
 * @typedef {Object} ShowcaseState
 * @property {number} continuousIndex - Непрерывный индекс прокрутки (0…count-1):
 *   доля пройденной дистанции. Пишется в CSS-переменную на каждом кадре.
 * @property {number} activeIndex - Округлённый индекс активной карточки.
 * @property {boolean} isPinned - Прижата ли обёртка к верху вьюпорта.
 */

/**
 * Считает состояние витрины из геометрии обёртки и вьюпорта.
 *
 * Если высота обёртки не больше вьюпорта, прокручивать нечего — витрина
 * фактически статична, поэтому возвращается нулевой индекс и снятый пин.
 * Иначе прогресс прокрутки нормируется в [0, 1], а `activeIndex` — это
 * `Math.round` от непрерывного индекса в границах списка.
 *
 * @param {ShowcaseGeometry} geometry - Геометрия витрины.
 * @returns {ShowcaseState} Непрерывный индекс, активный индекс и состояние пина.
 */
export const getShowcaseState = ({
  wrapperTop,
  wrapperHeight,
  viewportHeight,
  count,
}) => {
  const scrollableDistance = wrapperHeight - viewportHeight;

  if (scrollableDistance <= 0) {
    return { continuousIndex: 0, activeIndex: 0, isPinned: false };
  }

  const scrolled = -wrapperTop;
  const isPinned = scrolled >= 0 && scrolled <= scrollableDistance;

  const progress = clamp(scrolled / scrollableDistance, 0, 1);
  const continuousIndex = progress * (count - 1);
  const activeIndex = clamp(Math.round(continuousIndex), 0, count - 1);

  return { continuousIndex, activeIndex, isPinned };
};

/**
 * Геометрия для перехода к отрезку по клику на точку.
 * @typedef {Object} SegmentTarget
 * @property {number} wrapperTop - Абсолютная позиция обёртки в документе
 *   (`getBoundingClientRect().top + window.scrollY`).
 * @property {number} wrapperHeight - Высота высокой обёртки (`offsetHeight`).
 * @property {number} viewportHeight - Высота липкого вьюпорта (`offsetHeight`).
 * @property {number} count - Количество проектов в витрине.
 * @property {number} index - Индекс проекта, к которому нужен переход.
 */

/**
 * Возвращает позицию прокрутки документа, при которой витрина показывает
 * карточку `index`. Отрезки распределены равномерно по дистанции прокрутки:
 * первый проект — на верх обёртки, последний — на конец дистанции.
 *
 * @param {SegmentTarget} target - Геометрия и целевой индекс.
 * @returns {number} Значение `top` для `window.scrollTo`.
 */
export const getSegmentScrollTop = ({
  wrapperTop,
  wrapperHeight,
  viewportHeight,
  count,
  index,
}) => {
  const scrollableDistance = wrapperHeight - viewportHeight;
  return wrapperTop + (index / (count - 1)) * scrollableDistance;
};
