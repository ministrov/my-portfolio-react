import { useLanguageContext } from '../context/LanguageContext';

/**
 * Читает язык интерфейса и функцию переключения из контекста.
 *
 * Моста к i18next здесь больше нет: `i18n.changeLanguage` вызывает
 * `LanguageProvider` (`context/LanguageProvider.jsx`), который монтируется
 * всегда. Поэтому смена языка работает и без этого хука — например, если
 * `ToggleLang` нет в дереве.
 *
 * @returns {Object} Объект с текущим языком и функцией переключения языка.
 * @property {string} lang - Текущий язык (например, 'ru', 'en').
 * @property {Function} toggleLang - Функция для переключения языка.
 *
 * @example
 * const { lang, toggleLang } = useLanguage();
 * console.log(lang); // 'ru'
 * toggleLang(); // переключает на 'en'
 */
export const useLanguage = () => {
  const { lang, toggleLang } = useLanguageContext();

  return { lang, toggleLang };
};
