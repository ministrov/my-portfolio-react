import { DEFAULT_CONFIG } from '../../const';

/**
 * @typedef {Object} Star
 * @property {number} id - Уникальный идентификатор звезды
 * @property {number} size - Размер звезды в пикселях
 * @property {number} x - Позиция по X в процентах
 * @property {number} y - Позиция по Y в процентах
 * @property {number} baseOpacity - Базовая непрозрачность
 * @property {'pulse' | 'drift'} animationType - Тип анимации
 * @property {number} driftDistance - Дистанция дрейфа
 * @property {number} driftAngle - Угол дрейфа в градусах
 * @property {number} pulseIntensity - Интенсивность пульсации
 * @property {number} pulseDuration - Длительность пульсации
 * @property {number} duration - Общая длительность анимации
 * @property {string} color - Цвет звезды
 */

/**
 * @typedef {Object} GenerateStarsOptions
 * @property {number} count - Сколько звёзд сгенерировать
 * @property {string[]} colors - Палитра цветов звёзд
 * @property {() => number} [random=Math.random] - Источник случайных чисел
 *   в диапазоне [0, 1). Подменяется в тестах, чтобы генерация была
 *   детерминированной.
 */

/**
 * Считает количество звёзд по ширине окна: одна звезда на каждые 5 px,
 * но не меньше `minStars` и не больше `maxStars`.
 *
 * @param {number} width - Ширина окна в пикселях.
 * @param {number} minStars - Минимальное количество звёзд.
 * @param {number} maxStars - Максимальное количество звёзд.
 * @returns {number} Количество звёзд.
 */
export const getStarCount = (width, minStars, maxStars) =>
  Math.min(maxStars, Math.max(minStars, Math.floor(width / 5)));

/**
 * Генерирует набор звёзд с параметрами анимации.
 * Чистая функция без DOM: все случайные значения приходят из `random`.
 * Порядок вызовов `random` совпадает с историческим порядком внутри
 * компонента — от него зависит вид поля звёзд.
 *
 * @param {GenerateStarsOptions} options - Параметры генерации.
 * @returns {Star[]} Массив сгенерированных звёзд.
 */
export const generateStars = ({ count, colors, random = Math.random }) => {
  const stars = [];
  for (let i = 0; i < count; i++) {
    const color = colors[Math.floor(random() * colors.length)];
    const size =
      random() * (DEFAULT_CONFIG.STAR_SIZE_MAX - DEFAULT_CONFIG.STAR_SIZE_MIN) +
      DEFAULT_CONFIG.STAR_SIZE_MIN;
    const baseOpacity =
      random() *
        (DEFAULT_CONFIG.STAR_OPACITY_MAX - DEFAULT_CONFIG.STAR_OPACITY_MIN) +
      DEFAULT_CONFIG.STAR_OPACITY_MIN;

    const animationType =
      random() > DEFAULT_CONFIG.PULSE_PROBABILITY ? 'pulse' : 'drift';

    stars.push({
      id: i,
      size,
      x: random() * 100,
      y: random() * 100,
      baseOpacity,
      animationType,
      driftDistance:
        random() *
          (DEFAULT_CONFIG.DRIFT_DISTANCE_MAX -
            DEFAULT_CONFIG.DRIFT_DISTANCE_MIN) +
        DEFAULT_CONFIG.DRIFT_DISTANCE_MIN,
      driftAngle: random() * 360,
      pulseIntensity:
        random() *
          (DEFAULT_CONFIG.PULSE_INTENSITY_MAX -
            DEFAULT_CONFIG.PULSE_INTENSITY_MIN) +
        DEFAULT_CONFIG.PULSE_INTENSITY_MIN,
      pulseDuration:
        random() *
          (DEFAULT_CONFIG.PULSE_DURATION_MAX -
            DEFAULT_CONFIG.PULSE_DURATION_MIN) +
        DEFAULT_CONFIG.PULSE_DURATION_MIN,
      color,
      duration:
        random() *
          (DEFAULT_CONFIG.DRIFT_DURATION_MAX -
            DEFAULT_CONFIG.DRIFT_DURATION_MIN) +
        DEFAULT_CONFIG.DRIFT_DURATION_MIN,
    });
  }
  return stars;
};

/**
 * Возвращает конфигурацию анимации для звезды.
 * Чистая функция: зависит только от переданного объекта звезды.
 *
 * @param {Star} star - Объект звезды.
 * @returns {Object} Конфигурация анимации для Framer Motion.
 */
export const getStarAnimation = (star) => {
  if (star.animationType === 'pulse') {
    return {
      opacity: [
        star.baseOpacity,
        star.baseOpacity + star.pulseIntensity,
        star.baseOpacity,
      ],
      scale: [1, 1.3, 1],
      transition: {
        duration: star.pulseDuration,
        repeat: Infinity,
        repeatType: 'loop',
        ease: 'easeInOut',
      },
    };
  }

  const rad = (star.driftAngle * Math.PI) / 180;
  const x = Math.cos(rad) * star.driftDistance;
  const y = Math.sin(rad) * star.driftDistance;

  return {
    x: [0, x, 0, -x, 0],
    y: [0, y, 0, -y, 0],
    opacity: [
      star.baseOpacity,
      star.baseOpacity * 0.8,
      star.baseOpacity,
      star.baseOpacity * 0.6,
      star.baseOpacity,
    ],
    transition: {
      duration: star.duration,
      repeat: Infinity,
      repeatType: 'loop',
      ease: 'easeInOut',
    },
  };
};
