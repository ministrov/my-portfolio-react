import { useMemo } from 'react';
import { LazyMotion, m, domAnimation } from 'motion/react';
import { DEFAULT_CONFIG, BREAKPOINTS } from '../../const';
import { getStarAnimation } from './stars';
import useStarfield from './useStarfield';
import './styles.css';

/**
 * @typedef {Object} AnimatedBackgroundProps
 * @property {number} [maxStars] - Максимальное количество звёзд
 * @property {number} [minStars] - Минимальное количество звёзд
 * @property {string[]} [colors] - Массив цветов для звёзд
 * @property {boolean} [disabledOnMobile] - Отключить на мобильных устройствах
 * @property {boolean} [responsive] - Адаптировать количество звёзд при изменении размера окна
 */

/**
 * Анимированный фон со звёздами для портфолио.
 * Компонент только рендерит: генерация звёзд и поведение окна живут
 * в `useStarfield` и чистом модуле `stars.js`.
 *
 * @param {AnimatedBackgroundProps} props - Свойства компонента
 * @returns {JSX.Element|null} Компонент анимированного фона
 */
const AnimatedBackground = ({
  maxStars = DEFAULT_CONFIG.MAX_STARS,
  minStars = DEFAULT_CONFIG.MIN_STARS,
  colors = DEFAULT_CONFIG.COLORS,
  disabledOnMobile = true,
  responsive = true,
}) => {
  const { stars, prefersReducedMotion } = useStarfield({
    maxStars,
    minStars,
    colors,
    responsive,
  });

  /**
   * Мемоизированный рендер звёзд для оптимизации.
   * При включённой настройке "уменьшить движение" звёзды рендерятся статично.
   */
  const renderedStars = useMemo(() => {
    return stars.map((star) => (
      <m.div
        key={star.id}
        className="star"
        initial={{
          opacity: star.baseOpacity,
          scale: 1,
          x: 0,
          y: 0,
        }}
        animate={prefersReducedMotion ? undefined : getStarAnimation(star)}
        style={{
          width: `${star.size}px`,
          height: `${star.size}px`,
          left: `${star.x}%`,
          top: `${star.y}%`,
          background: `${star.color}`,
          boxShadow: `0 0 ${star.size * 3}px ${star.color}`,
        }}
      />
    ));
  }, [stars, prefersReducedMotion]);

  // Проверка на мобильные устройства
  const isMobile = window.innerWidth <= BREAKPOINTS.MOBILE;
  if (disabledOnMobile && isMobile) {
    return null;
  }

  return (
    <div className="background" aria-hidden="true" role="presentation">
      <LazyMotion features={domAnimation}>{renderedStars}</LazyMotion>
    </div>
  );
};

export default AnimatedBackground;
