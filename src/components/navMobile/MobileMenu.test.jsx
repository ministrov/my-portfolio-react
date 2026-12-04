import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  within,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import '../../utils/i18n/index'; // инициализирует i18next (язык по умолчанию — ru)
import MobileMenu from './MobileMenu';

// motion кэширует prefers-reduced-motion на уровне модуля при первом чтении —
// значение подменяется напрямую. Мок частичный: LazyMotion, m и
// AnimatePresence нужны меню настоящими.
const reducedMotion = vi.hoisted(() => ({ current: false }));

vi.mock('motion/react', async (importOriginal) => ({
  ...(await importOriginal()),
  useReducedMotion: () => reducedMotion.current,
}));

/**
 * Выводит текущий адрес роутера — по нему видно, был ли переход.
 * @returns {JSX.Element} Адрес в `data-testid="location"`.
 */
const LocationProbe = () => {
  const { pathname, hash } = useLocation();
  return <output data-testid="location">{pathname + hash}</output>;
};

/**
 * Рендерит открытое меню на странице `/no-such-page` рядом с заголовком
 * контактов — целью прокрутки «Контактов». В jsdom нет `scrollIntoView`,
 * поэтому он подменяется моком прямо на элементе. Роутер нужен
 * пунктам-маршрутам (`NavLink`) и переходу к контактам.
 * @param {Object} [options]
 * @param {boolean} [options.withContacts=true] - Есть ли на странице секция контактов.
 * @returns {{ onClose: Function, heading: HTMLElement | null }} Колбэк закрытия и заголовок.
 */
const renderMenu = ({ withContacts = true } = {}) => {
  const onClose = vi.fn();

  render(
    <MemoryRouter initialEntries={['/no-such-page']}>
      <MobileMenu isOpen onClose={onClose} />
      {withContacts && <h2 id="contact-heading">Связаться</h2>}
      <LocationProbe />
    </MemoryRouter>
  );

  const heading = document.getElementById('contact-heading');
  if (heading) heading.scrollIntoView = vi.fn();

  return { onClose, heading };
};

/**
 * Рендерит меню в закрытом состоянии рядом с «бургером» — элементом, который
 * его открыл, — и первой ссылкой десктопной навигации (запасная цель фокуса).
 * Позволяет открывать и закрывать меню, не размонтируя дерево.
 *
 * @returns {{
 *   open: Function,
 *   close: Function,
 *   burger: HTMLElement,
 *   desktopLink: HTMLElement,
 * }} Функции смены состояния и элементы фокуса.
 */
const renderClosableMenu = () => {
  const tree = (isOpen) => (
    <MemoryRouter>
      <button type="button" className="nav-mobile__burger">
        Гамбургер
      </button>
      <a className="nav-list__link" href="#about">
        Обо мне
      </a>
      <MobileMenu isOpen={isOpen} onClose={vi.fn()} />
    </MemoryRouter>
  );

  const { rerender } = render(tree(false));

  return {
    open: () => rerender(tree(true)),
    close: () => rerender(tree(false)),
    burger: screen.getByRole('button', { name: 'Гамбургер' }),
    desktopLink: screen.getByRole('link', { name: 'Обо мне' }),
  };
};

describe('MobileMenu', () => {
  afterEach(() => {
    reducedMotion.current = false;
  });

  it('закрытое меню ничего не рендерит', () => {
    render(
      <MemoryRouter>
        <MobileMenu isOpen={false} onClose={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('показывает пункты «Обо мне», «Проекты», «Контакты» в этом порядке', () => {
    renderMenu();

    const list = screen.getByRole('list');
    // role="list" — иначе при list-style: none Safari + VoiceOver
    // не объявляет список
    expect(list).toHaveAttribute('role', 'list');
    const links = within(list).getAllByRole('link');

    expect(links.map((link) => link.textContent)).toEqual([
      'Обо мне',
      'Проекты',
      'Контакты',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/about',
      '/projects',
      '#contact-heading',
    ]);
  });

  it('шеврон пункта декоративный и не попадает в доступное имя ссылки', () => {
    renderMenu();

    const links = within(screen.getByRole('list')).getAllByRole('link');

    links.forEach((link) => {
      expect(link).toHaveAccessibleName(link.textContent);
      expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('подпись «Язык сайта» стоит перед переключателем и не меняет его доступное имя', () => {
    renderMenu();

    const label = screen.getByText('Язык сайта');
    const toggle = screen.getByRole('group', {
      name: 'Переключить язык интерфейса',
    });

    expect(
      label.compareDocumentPosition(toggle) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('ссылка «Скачать резюме» скачивает PDF и стоит перед «Обсудить проект»', () => {
    renderMenu();

    const cvLink = screen.getByRole('link', { name: 'Скачать резюме' });
    const cta = screen.getByRole('button', { name: /Обсудить проект/ });

    expect(cvLink).toHaveAttribute('download', 'Anton_Zhilin_CV.pdf');
    expect(cvLink.getAttribute('href')).toMatch(/my-cv.*\.pdf/);
    expect(cta).toHaveClass('cta-button--outline');
    expect(
      cvLink.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('«Контакты» закрывают меню, а в следующем кадре плавно прокручивают к заголовку', async () => {
    const { onClose, heading } = renderMenu();

    // fireEvent возвращает false, если обработчик отменил переход по якорю
    const notPrevented = fireEvent.click(
      screen.getByRole('link', { name: 'Контакты' })
    );

    expect(notPrevented).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(heading.scrollIntoView).not.toHaveBeenCalled();

    await waitFor(() =>
      expect(heading.scrollIntoView).toHaveBeenCalledWith({
        behavior: 'smooth',
      })
    );
  });

  it('при reduced motion прокручивает к контактам без анимации', async () => {
    reducedMotion.current = true;
    const { heading } = renderMenu();

    fireEvent.click(screen.getByRole('link', { name: 'Контакты' }));

    await waitFor(() =>
      expect(heading.scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto' })
    );
  });

  it('«Контакты» при контактах на странице не меняют адрес', async () => {
    const { heading } = renderMenu();

    fireEvent.click(screen.getByRole('link', { name: 'Контакты' }));

    await waitFor(() => expect(heading.scrollIntoView).toHaveBeenCalled());
    expect(screen.getByTestId('location')).toHaveTextContent('/no-such-page');
  });

  it('«Контакты» переводят фокус на заголовок контактов', async () => {
    const { heading } = renderMenu();

    fireEvent.click(screen.getByRole('link', { name: 'Контакты' }));

    await waitFor(() => expect(document.activeElement).toBe(heading));
    expect(heading).toHaveAttribute('tabindex', '-1');
  });

  describe('фокус при закрытии', () => {
    it('возвращает фокус на элемент, открывший меню, если он ещё виден', () => {
      const { open, close, burger } = renderClosableMenu();

      // jsdom не считает раскладку: getClientRects всегда пуст. Видимый
      // бургер имитируется непустым списком прямоугольников.
      burger.getClientRects = () => [{}];

      burger.focus();
      open();
      close();

      expect(document.activeElement).toBe(burger);
    });

    it('после автозакрытия, когда открывший элемент скрыт, ставит фокус на первую ссылку десктопной навигации', () => {
      const { open, close, burger, desktopLink } = renderClosableMenu();

      burger.focus();
      open();
      close();

      expect(document.activeElement).toBe(desktopLink);
    });
  });

  it('без секции контактов (404) «Контакты» закрывают меню и ведут на главную к контактам', async () => {
    const { onClose } = renderMenu({ withContacts: false });

    fireEvent.click(screen.getByRole('link', { name: 'Контакты' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent(
        '/#contact-heading'
      )
    );
  });

  it('без секции контактов (404) «Обсудить проект» закрывает меню и ведёт на главную к контактам', async () => {
    const { onClose } = renderMenu({ withContacts: false });

    fireEvent.click(screen.getByRole('button', { name: /Обсудить проект/ }));

    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent(
        '/#contact-heading'
      )
    );
  });
});
