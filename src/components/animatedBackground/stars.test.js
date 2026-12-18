import { describe, it, expect } from 'vitest';
import { getStarCount, generateStars, getStarAnimation } from './stars';
import { DEFAULT_CONFIG } from '../../const';

/** Палитра для тестов: значения не важны, важен только выбор по индексу. */
const COLORS = ['#ffffff', '#000000'];

/**
 * Детерминированный генератор псевдослучайных чисел в [0, 1).
 * Линейный конгруэнтный генератор: одна и та же seed даёт одну и ту же
 * последовательность от запуска к запуску.
 *
 * @param {number} seed - Начальное значение.
 * @returns {() => number} Функция, отдающая следующее число.
 */
const createRandom = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

describe('getStarCount', () => {
  it('не опускается ниже minStars на узком окне', () => {
    // floor(100 / 5) = 20, что меньше минимума 50
    expect(getStarCount(100, 50, 140)).toBe(50);
  });

  it('не поднимается выше maxStars на широком окне', () => {
    // floor(10000 / 5) = 2000, что больше максимума 140
    expect(getStarCount(10000, 50, 140)).toBe(140);
  });

  it('между границами берёт одну звезду на каждые 5 px', () => {
    expect(getStarCount(500, 50, 140)).toBe(100);
  });
});

describe('generateStars', () => {
  it('при одинаковой последовательности random отдаёт одинаковые звёзды', () => {
    const first = generateStars({
      count: 3,
      colors: COLORS,
      random: createRandom(42),
    });
    const second = generateStars({
      count: 3,
      colors: COLORS,
      random: createRandom(42),
    });

    expect(first).toEqual(second);
  });

  it('при разной последовательности random отдаёт разные звёзды', () => {
    const first = generateStars({
      count: 3,
      colors: COLORS,
      random: createRandom(1),
    });
    const second = generateStars({
      count: 3,
      colors: COLORS,
      random: createRandom(2),
    });

    expect(first).not.toEqual(second);
  });

  it('генерирует ровно count звёзд с id по порядку', () => {
    const stars = generateStars({
      count: 5,
      colors: COLORS,
      random: createRandom(7),
    });

    expect(stars).toHaveLength(5);
    expect(stars.map((star) => star.id)).toEqual([0, 1, 2, 3, 4]);
  });

  it('при random, всегда равном 0, отдаёт минимальные значения полей', () => {
    const [star] = generateStars({
      count: 1,
      colors: COLORS,
      random: () => 0,
    });

    expect(star.color).toBe(COLORS[0]);
    expect(star.size).toBe(DEFAULT_CONFIG.STAR_SIZE_MIN);
    expect(star.baseOpacity).toBe(DEFAULT_CONFIG.STAR_OPACITY_MIN);
    // 0 > PULSE_PROBABILITY ложно, значит ветка drift
    expect(star.animationType).toBe('drift');
    expect(star.x).toBe(0);
    expect(star.y).toBe(0);
    expect(star.driftDistance).toBe(DEFAULT_CONFIG.DRIFT_DISTANCE_MIN);
    expect(star.driftAngle).toBe(0);
    expect(star.pulseIntensity).toBe(DEFAULT_CONFIG.PULSE_INTENSITY_MIN);
    expect(star.pulseDuration).toBe(DEFAULT_CONFIG.PULSE_DURATION_MIN);
    expect(star.duration).toBe(DEFAULT_CONFIG.DRIFT_DURATION_MIN);
  });

  it('держит все числовые поля в заданных диапазонах', () => {
    const stars = generateStars({
      count: 50,
      colors: COLORS,
      random: createRandom(9),
    });

    for (const star of stars) {
      expect(COLORS).toContain(star.color);
      expect(['pulse', 'drift']).toContain(star.animationType);

      expect(star.size).toBeGreaterThanOrEqual(DEFAULT_CONFIG.STAR_SIZE_MIN);
      expect(star.size).toBeLessThanOrEqual(DEFAULT_CONFIG.STAR_SIZE_MAX);

      expect(star.baseOpacity).toBeGreaterThanOrEqual(
        DEFAULT_CONFIG.STAR_OPACITY_MIN
      );
      expect(star.baseOpacity).toBeLessThanOrEqual(
        DEFAULT_CONFIG.STAR_OPACITY_MAX
      );

      expect(star.x).toBeGreaterThanOrEqual(0);
      expect(star.x).toBeLessThan(100);
      expect(star.y).toBeGreaterThanOrEqual(0);
      expect(star.y).toBeLessThan(100);

      expect(star.driftDistance).toBeGreaterThanOrEqual(
        DEFAULT_CONFIG.DRIFT_DISTANCE_MIN
      );
      expect(star.driftDistance).toBeLessThanOrEqual(
        DEFAULT_CONFIG.DRIFT_DISTANCE_MAX
      );

      expect(star.driftAngle).toBeGreaterThanOrEqual(0);
      expect(star.driftAngle).toBeLessThan(360);

      expect(star.pulseIntensity).toBeGreaterThanOrEqual(
        DEFAULT_CONFIG.PULSE_INTENSITY_MIN
      );
      expect(star.pulseIntensity).toBeLessThanOrEqual(
        DEFAULT_CONFIG.PULSE_INTENSITY_MAX
      );

      expect(star.pulseDuration).toBeGreaterThanOrEqual(
        DEFAULT_CONFIG.PULSE_DURATION_MIN
      );
      expect(star.pulseDuration).toBeLessThanOrEqual(
        DEFAULT_CONFIG.PULSE_DURATION_MAX
      );

      expect(star.duration).toBeGreaterThanOrEqual(
        DEFAULT_CONFIG.DRIFT_DURATION_MIN
      );
      expect(star.duration).toBeLessThanOrEqual(
        DEFAULT_CONFIG.DRIFT_DURATION_MAX
      );
    }
  });
});

describe('getStarAnimation', () => {
  it('для pulse отдаёт пульсацию opacity и scale с pulseDuration', () => {
    const animation = getStarAnimation({
      animationType: 'pulse',
      baseOpacity: 0.25,
      pulseIntensity: 0.5,
      pulseDuration: 3,
    });

    expect(animation.opacity).toEqual([0.25, 0.75, 0.25]);
    expect(animation.scale).toEqual([1, 1.3, 1]);
    expect(animation.transition.duration).toBe(3);
    expect(animation.transition.repeat).toBe(Infinity);
    expect(animation.x).toBeUndefined();
    expect(animation.y).toBeUndefined();
  });

  it('для drift считает смещение по углу и длительность из duration', () => {
    const animation = getStarAnimation({
      animationType: 'drift',
      baseOpacity: 0.5,
      driftDistance: 10,
      driftAngle: 0,
      duration: 6,
    });

    expect(animation.x).toHaveLength(5);
    // cos(0) * 10 = 10, третий элемент — обратное смещение
    expect(animation.x[1]).toBeCloseTo(10);
    expect(animation.x[3]).toBeCloseTo(-10);
    expect(animation.y.every((value) => value === 0)).toBe(true);
    expect(animation.opacity).toEqual([0.5, 0.4, 0.5, 0.3, 0.5]);
    expect(animation.transition.duration).toBe(6);
    expect(animation.transition.repeat).toBe(Infinity);
    expect(animation.scale).toBeUndefined();
  });
});
