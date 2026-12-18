import { memo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useInView } from 'motion/react';
import Heading from '../../components/heading/Heading';
import ButtonLink from '../../components/buttonLink/ButtonLink';
import CtaButton from '../../components/ctaButton/CtaButton';
import Breadcrumbs from '../../components/breadcrumbs/Breadcrumbs';
import AboutStory from '../../components/aboutStory/AboutStory';
import AuthorIdentity from '../../components/authorIdentity/AuthorIdentity';
import AboutStat from '../../components/aboutStat/AboutStat';
import Tag from '../../components/tag/Tag';
import { ABOUT_TECH_TAGS, ABOUT_STATS } from '../../const';
import cvPdf from '../../assets/pdfs/my-cv.pdf';
import './style.css';

/**
 * Компонент секции "Обо мне".
 * Отображает идентификационную карточку (фото, имя, роль, доступность, соцсети),
 * нарративный текст (AboutStory), статистику и технологический стек.
 *
 * @component
 * @param {Object} props - Пропсы компонента
 * @param {boolean} [props.link=false] - Показывать ли карточку автора и ссылку на страницу "Обо мне"
 * @param {boolean} [props.button=false] - Показывать ли под тегами пару кнопок «Скачать
 *   резюме ↓» (ссылка-скачивание) и «Обсудить проект →» (`CtaButton`, контур) —
 *   на /about резюме доступно без бургер-меню
 * @param {boolean} [props.border=false] - Режим отдельной страницы /about: хлебные крошки
 *   и модификатор `about__without`
 * @param {(1|2)} [props.headingLevel=2] - Уровень заголовка «Немного обо мне»: на /about
 *   он главный на странице (1), на главной — заголовок секции (2)
 * @example
 * <About link />
 * <About border button headingLevel={1} />
 */
const About = ({
  link = false,
  button = false,
  border = false,
  headingLevel = 2,
}) => {
  const { t } = useTranslation();
  // Гейт расшифровки плашек: строка статистики должна попасть в кадр.
  // `once` обязателен — расшифровка это момент прибытия, а не фоновый цикл;
  // без него факты переигрывались бы на каждом возврате скроллом
  const statsRef = useRef(null);
  const areStatsInView = useInView(statsRef, { once: true });

  return (
    <section
      className={`about ${border ? 'about__without' : ''}`}
      aria-labelledby="about-heading"
    >
      <div className="container">
        {border && (
          <Breadcrumbs
            items={[
              { id: 1, name: t('breadcrumbs.home'), link: '/' },
              { id: 2, name: t('breadcrumbs.about') },
            ]}
          />
        )}
        <div className="about__wrapper">
          {/* Левая колонка: заголовок + идентификационная карточка */}
          <div className="about__left">
            <Heading
              id="about-heading"
              title={t('heading.about.name')}
              accent={t('heading.about.accent')}
              level={headingLevel}
            />
            {link && <AuthorIdentity />}
          </div>

          {/* Правая колонка: нарратив, статистика, стек, CTA */}
          <div className="about__right">
            <AboutStory />

            {/* Статистика — чипы с ключевыми фактами.
                role="list" — при list-style: none (main.css) Safari +
                VoiceOver не объявляет список */}
            <ul className="about__stats" ref={statsRef} role="list">
              {ABOUT_STATS.map(({ number, labelKey }, index) => (
                <AboutStat
                  key={labelKey}
                  value={number}
                  label={t(labelKey)}
                  // Плашки расходятся во времени, но суммарная задержка
                  // ограничена: четыре чипа читаются как один ряд, а не
                  // как четыре отдельных события
                  delayMs={index * 90}
                  active={areStatsInView}
                />
              ))}
            </ul>

            {/* Технологический стек — теги; role="list" — см. статистику выше */}
            <ul
              className="about__tech"
              aria-label={t('about.techAriaLabel')}
              role="list"
            >
              {ABOUT_TECH_TAGS.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </ul>

            {/* Пара действий, как в мобильном меню: резюме первым (работа
                важнее фриланса), «Обсудить проект» — контурной кнопкой рядом.
                Имя файла — то же, что в меню и на первом экране главной */}
            {button && (
              <div className="about__actions">
                <a
                  className="about__cv pill-button"
                  href={cvPdf}
                  download="Anton_Zhilin_CV.pdf"
                >
                  {t('hero.btn')}
                  <span aria-hidden="true">↓</span>
                </a>
                <CtaButton variant="outline" className="about__cta" />
              </div>
            )}

            {link && (
              <div className="about__link-box">
                <ButtonLink
                  className="about__link"
                  path="/about"
                  text={t('about.link')}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(About);
