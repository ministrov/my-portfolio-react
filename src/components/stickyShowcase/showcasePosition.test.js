import { describe, it, expect } from 'vitest';
import { getShowcaseState, getSegmentScrollTop } from './showcasePosition';

describe('getShowcaseState', () => {
  it('когда обёртка не выше вьюпорта — нулевой индекс и снятый пин', () => {
    const state = getShowcaseState({
      wrapperTop: 0,
      wrapperHeight: 800,
      viewportHeight: 800,
      count: 4,
    });

    expect(state).toEqual({
      continuousIndex: 0,
      activeIndex: 0,
      isPinned: false,
    });
  });

  it('обёртка ниже вьюпорта тоже считается «нечего прокручивать»', () => {
    const state = getShowcaseState({
      wrapperTop: -120,
      wrapperHeight: 600,
      viewportHeight: 800,
      count: 4,
    });

    expect(state).toEqual({
      continuousIndex: 0,
      activeIndex: 0,
      isPinned: false,
    });
  });

  it('пока обёртка не дошла до верха, прогресс зажат в 0 и пин снят', () => {
    // дистанция 1000, обёртка ещё на 200 px ниже верха вьюпорта
    const state = getShowcaseState({
      wrapperTop: 200,
      wrapperHeight: 1800,
      viewportHeight: 800,
      count: 4,
    });

    expect(state.continuousIndex).toBe(0);
    expect(state.activeIndex).toBe(0);
    expect(state.isPinned).toBe(false);
  });

  it('внутри дистанции считает прогресс и ставит пин', () => {
    // дистанция 1000, ушли на 500 — половина; continuous = 0.5 * 3
    const state = getShowcaseState({
      wrapperTop: -500,
      wrapperHeight: 1800,
      viewportHeight: 800,
      count: 4,
    });

    expect(state.continuousIndex).toBeCloseTo(1.5);
    expect(state.activeIndex).toBe(2);
    expect(state.isPinned).toBe(true);
  });

  it('на самой границе дистанции пин ещё стоит', () => {
    const start = getShowcaseState({
      wrapperTop: 0,
      wrapperHeight: 1800,
      viewportHeight: 800,
      count: 4,
    });
    const end = getShowcaseState({
      wrapperTop: -1000,
      wrapperHeight: 1800,
      viewportHeight: 800,
      count: 4,
    });

    expect(start.isPinned).toBe(true);
    expect(start.continuousIndex).toBe(0);

    expect(end.isPinned).toBe(true);
    expect(end.continuousIndex).toBe(3);
    expect(end.activeIndex).toBe(3);
  });

  it('после дистанции прогресс зажат в конец и пин снят', () => {
    // дистанция 1000, ушли на 1500 — за границей
    const state = getShowcaseState({
      wrapperTop: -1500,
      wrapperHeight: 1800,
      viewportHeight: 800,
      count: 4,
    });

    expect(state.continuousIndex).toBe(3);
    expect(state.activeIndex).toBe(3);
    expect(state.isPinned).toBe(false);
  });
});

describe('getShowcaseState — округление activeIndex', () => {
  /**
   * Состояние на дистанции 1000 px при трёх проектах: непрерывный индекс
   * равен `scrolled / 500`, то есть двум долям прокрутки.
   * @param {number} scrolled - Насколько обёртка ушла вверх, px.
   * @returns {Object} Состояние витрины.
   */
  const stateAt = (scrolled) =>
    getShowcaseState({
      wrapperTop: -scrolled,
      wrapperHeight: 1800,
      viewportHeight: 800,
      count: 3,
    });

  it('continuousIndex 0.49 округляется вниз до 0', () => {
    const state = stateAt(245);

    expect(state.continuousIndex).toBeCloseTo(0.49);
    expect(state.activeIndex).toBe(0);
  });

  it('continuousIndex 0.5 по Math.round поднимается до 1', () => {
    const state = stateAt(250);

    expect(state.continuousIndex).toBeCloseTo(0.5);
    expect(state.activeIndex).toBe(1);
  });

  it('continuousIndex 1.5 по Math.round поднимается до 2', () => {
    const state = stateAt(750);

    expect(state.continuousIndex).toBeCloseTo(1.5);
    expect(state.activeIndex).toBe(2);
  });
});

describe('getSegmentScrollTop', () => {
  // обёртка 3200 px в документе на 2000 px, вьюпорт 800 px: дистанция 2400
  const geometry = {
    wrapperTop: 2000,
    wrapperHeight: 3200,
    viewportHeight: 800,
    count: 4,
  };

  it('для первого проекта отдаёт абсолютный верх обёртки', () => {
    expect(getSegmentScrollTop({ ...geometry, index: 0 })).toBe(2000);
  });

  it('для последнего проекта отдаёт конец дистанции', () => {
    expect(getSegmentScrollTop({ ...geometry, index: 3 })).toBe(4400);
  });

  it('для средних проектов делит дистанцию равномерно', () => {
    expect(getSegmentScrollTop({ ...geometry, index: 1 })).toBe(2800);
    expect(getSegmentScrollTop({ ...geometry, index: 2 })).toBe(3600);
  });
});
