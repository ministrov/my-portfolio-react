import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';

/**
 * `id` заголовка секции контактов (`sections/contact/Contact.jsx`) — единая
 * цель «Обсудить проект» и «Контактов». От ухода под фикс-хедер заголовок
 * защищает `scroll-margin-top` из правила `[id$='-heading']` в `main.css`.
 */
export const CONTACT_HEADING_ID = 'contact-heading';

/**
 * Переводит фокус на заголовок контактов.
 *
 * У `<h2>` без `tabindex` вызов `focus()` — молчаливый no-op, поэтому
 * атрибут выставляется перед фокусом. `-1` делает элемент программно
 * фокусируемым, но не добавляет его в Tab-порядок. `preventScroll` нужен,
 * чтобы фокус не перехватил прокрутку: к заголовку уже привёл
 * `scrollIntoView`, а повторная прокрутка браузером могла бы срезать
 * `scroll-margin-top` из `main.css`.
 *
 * @param {HTMLElement} heading - Заголовок секции контактов.
 */
const focusHeading = (heading) => {
  if (!heading.hasAttribute('tabindex')) {
    heading.setAttribute('tabindex', '-1');
  }

  heading.focus({ preventScroll: true });
};

/**
 * Хук перехода к контактам с любой страницы.
 * Возвращает функцию, которая в следующем кадре — когда меню или модалка,
 * закрытые перед вызовом, уже отпустили блокировку скролла — ищет заголовок
 * контактов. Он есть на странице (главная, /about, /projects) — прокрутка
 * к нему без смены адреса и фокус на нём: клавиатурный пользователь
 * продолжает с секции, а не с кнопки, которую нажал; его нет (404) — переход
 * на `/#contact-heading`, дальше главную докручивает `ScrollToTop`, а фокус
 * остаётся на месте — заголовка, куда его ставить, на 404 нет. При
 * `prefers-reduced-motion` прокрутка мгновенная. Заголовок лежит в другом
 * компоненте, поэтому ищется по id, а не через ref.
 *
 * @returns {Function} `goToContacts()` — аргументы игнорирует, поэтому
 *   годится прямо в `onClick`.
 *
 * @example
 * const goToContacts = useGoToContacts();
 * <button type="button" onClick={goToContacts}>Обсудить проект</button>
 */
const useGoToContacts = () => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  return useCallback(() => {
    requestAnimationFrame(() => {
      const heading = document.getElementById(CONTACT_HEADING_ID);

      if (heading) {
        heading.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
        focusHeading(heading);
      } else {
        navigate(`/#${CONTACT_HEADING_ID}`);
      }
    });
  }, [navigate, prefersReducedMotion]);
};

export default useGoToContacts;
