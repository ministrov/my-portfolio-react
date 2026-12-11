import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useScrambleText from './useScrambleText';

/** Склеивает глифы в строку так, как их видит пользователь. */
const joinChars = (glyphs) => glyphs.map(({ char }) => char).join('');

/**
 * Заглушка `matchMedia` для jsdom: совпадение выключено (анимация работает),
 * подписка и отписка — пустые функции.
 * @returns {Object} Объект `MediaQueryList`.
 */
const createMatchMediaStub = () => ({
  matches: false,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
});

describe('useScrambleText', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => createMatchMediaStub())
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  // Регресс S03-T12: при смене языка подзаголовок ~0,7 с показывал глифы
  // прежнего текста — состояние принадлежало старой строке.
  it('при смене текста сразу отдаёт новый текст, без старых глифов', () => {
    const { result, rerender } = renderHook(
      ({ text }) => useScrambleText(text, { delayMs: 0 }),
      { initialProps: { text: 'Привет' } }
    );

    expect(joinChars(result.current)).toBe('Привет');

    rerender({ text: 'Hello' });

    expect(joinChars(result.current)).toBe('Hello');
    expect(result.current.every(({ locked }) => locked)).toBe(true);
  });

  it('после смены текста расшифровка идёт заново и доходит до нового текста', () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ text }) =>
        useScrambleText(text, { delayMs: 0, stepMs: 10, tickMs: 10 }),
      { initialProps: { text: 'Да' } }
    );

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(joinChars(result.current)).toBe('Да');

    rerender({ text: 'Yes' });
    expect(joinChars(result.current)).toBe('Yes');

    act(() => {
      vi.advanceTimersByTime(10);
    });

    // Первый символ раскрыт, остальные — случайные латинские: глифов
    // кириллицы прежнего текста нет.
    expect(result.current[0]).toEqual({ char: 'Y', locked: true });
    expect(/[а-яё]/i.test(joinChars(result.current))).toBe(false);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(joinChars(result.current)).toBe('Yes');
  });
});
