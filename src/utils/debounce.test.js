import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import debounce from './debounce';

describe('debounce function', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('сразу после вызова `func` не вызвана', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 250);
    debounced();

    expect(fn).not.toHaveBeenCalled();
  });

  it('после 250 мс — ровно один вызов', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 250);
    debounced('привет');

    vi.advanceTimersByTime(249);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('привет');
  });

  it('три быстрых вызова → один вызов с аргументами последнего', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 250);

    debounced('первый');
    debounced('второй');
    debounced('третий');

    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(250);

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('третий');
  });

  it('после паузы следующий вызов снова срабатывает', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 250);

    debounced('a');

    vi.advanceTimersByTime(250);

    expect(fn).toHaveBeenCalledTimes(1);

    debounced('b');

    vi.advanceTimersByTime(250);

    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith('b');
  });
});
