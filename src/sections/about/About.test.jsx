import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import i18n from '../../utils/i18n/index'; // инициализирует i18next (язык по умолчанию — ru)
import About from './About';

// Английский словарь приезжает отдельным чанком (S04-T04), поэтому тест,
// который читает ресурсы обоих языков, догружает его сам.
beforeAll(async () => {
  await i18n.changeLanguage('en');
  await i18n.changeLanguage('ru');
});

// Плашки фактов меряют символы через canvas и спрашивают matchMedia — в jsdom
// нет ни того, ни другого. Тесты про заголовок и пару кнопок, плашки им не
// нужны — поэтому заглушены.
vi.mock('../../components/aboutStat/AboutStat', () => ({
  default: () => null,
}));

/**
 * Рендерит секцию в роутере: хлебным крошкам нужен `Link`.
 * @param {Object} [props] - Пропсы секции About.
 * @returns {ReturnType<typeof render>} Результат рендера.
 */
const renderAbout = (props) =>
  render(
    <MemoryRouter>
      <About {...props} />
    </MemoryRouter>
  );

describe('About', () => {
  it('по умолчанию «Немного обо мне» — заголовок секции h2, как на главной', () => {
    renderAbout();

    expect(
      screen.getByRole('heading', { level: 2, name: 'Немного обо мне' })
    ).toHaveAttribute('id', 'about-heading');
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });

  it('с headingLevel={1} «Немного обо мне» — главный заголовок страницы h1', () => {
    renderAbout({ border: true, headingLevel: 1 });

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveAccessibleName('Немного обо мне');
    expect(headings[0]).toHaveAttribute('id', 'about-heading');
  });

  it('с button — «Скачать резюме» скачивает PDF и стоит перед контурной «Обсудить проект»', () => {
    renderAbout({ border: true, button: true, headingLevel: 1 });

    const cvLink = screen.getByRole('link', { name: 'Скачать резюме' });
    const cta = screen.getByRole('button', { name: /Обсудить проект/ });

    expect(cvLink).toHaveAttribute('download', 'Anton_Zhilin_CV.pdf');
    expect(cvLink.getAttribute('href')).toMatch(/my-cv.*\.pdf/);
    expect(cta).toHaveClass('cta-button--outline');
    expect(
      cvLink.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('без button (главная) — ни ссылки на резюме, ни «Обсудить проект»', () => {
    renderAbout({ link: true });

    expect(
      screen.queryByRole('link', { name: 'Скачать резюме' })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Обсудить проект/ })
    ).not.toBeInTheDocument();
  });

  // role="list" — не дубль: при list-style: none (глобально у li в main.css)
  // Safari с VoiceOver перестаёт объявлять список и число пунктов
  it('статистика и стек объявлены списком, у стека своё доступное имя', () => {
    const { container } = renderAbout();

    const stats = container.querySelector('.about__stats');
    const tech = container.querySelector('.about__tech');

    expect(stats).toHaveAttribute('role', 'list');
    expect(tech).toHaveAttribute('role', 'list');
    expect(tech).toHaveAccessibleName('Технологии, с которыми работаю');
  });

  // Два списка стека на /about читались бы как «список, список» без различия
  it('стек секции и группа «Мой стек» названы по-разному в RU и EN', () => {
    ['ru', 'en'].forEach((lng) => {
      const sectionTech = i18n.getResource(
        lng,
        'translation',
        'about.techAriaLabel'
      );
      const capabilities = i18n.getResource(
        lng,
        'translation',
        'aboutCapabilities.ariaLabel'
      );

      expect(typeof sectionTech).toBe('string');
      expect(typeof capabilities).toBe('string');
      expect(sectionTech).not.toBe(capabilities);
    });

    expect(i18n.getResource('ru', 'translation', 'about.techAriaLabel')).toBe(
      'Технологии, с которыми работаю'
    );
    expect(i18n.getResource('en', 'translation', 'about.techAriaLabel')).toBe(
      'Technologies I work with'
    );
  });

  it('хлебные крошки на /about — список с role="list"', () => {
    const { container } = renderAbout({ border: true, headingLevel: 1 });

    expect(container.querySelector('.breadcrumbs__list')).toHaveAttribute(
      'role',
      'list'
    );
  });
});
