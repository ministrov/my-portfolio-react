import { useState, useEffect, useMemo } from 'react';
import debounce from '../../utils/debounce';
import useMediaQuery from '../../hooks/useMediaQuery';
import { getStarCount, generateStars } from './stars';

/** Медиа-запрос для определения предпочтения уменьшенного движения */
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * @typedef {Object} UseStarfieldOptions
 * @property {number} maxStars - Максимальное количество звёзд
 * @property {number} minStars - Минимальное количество звёзд
 * @property {string[]} colors - Палитра цветов звёзд
 * @property {boolean} responsive - Пересчитывать ли поле при ресайзе окна
 */

/**
 * Хук звёздного поля: хранит размер окна, следит за настройкой
 * «уменьшить движение» и держит мемоизированный набор звёзд.
 *
 * Живёт рядом с компонентом (`AnimatedBackground`), а не в общих `hooks/`:
 * это локальная логика одного компонента.
 *
 * @param {UseStarfieldOptions} options - Параметры поля.
 * @returns {{ stars: import('./stars').Star[],
 *   prefersReducedMotion: boolean }} Звёзды и настройка движения.
 */
const useStarfield = ({ maxStars, minStars, colors, responsive }) => {
  const [windowSize, setWindowSize] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));

  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);

  // Пересчёт размера окна — с debounce, как было в компоненте: ресайз
  // не должен перегенерировать звёзды на каждом кадре перетаскивания.
  useEffect(() => {
    if (!responsive) return;

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    const debouncedResize = debounce(handleResize, 250);
    window.addEventListener('resize', debouncedResize);

    return () => {
      window.removeEventListener('resize', debouncedResize);
    };
  }, [responsive]);

  /**
   * Звёзды — производная от параметров и ширины окна, поэтому вычисляются
   * мемоизацией, а не состоянием: эффект с setState давал лишний рендер и
   * пустой фон на первом кадре. `generateStars` использует Math.random(),
   * так что пересчёт допустим только при смене зависимостей.
   */
  const stars = useMemo(() => {
    const count = getStarCount(windowSize.width, minStars, maxStars);
    return generateStars({ count, colors });
  }, [maxStars, minStars, colors, windowSize.width]);

  return { stars, prefersReducedMotion };
};

export default useStarfield;
