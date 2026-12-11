import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MdArrowForward } from 'react-icons/md';
import ShowcasingCard from '../showcasingCard/ShowcasingCard';
import ShowcasingCardPicture from '../showcasingCard/ShowcasingCardPicture';
import ShowcaseCarousel from '../showcaseCarousel/ShowcaseCarousel';
import useStickyShowcase from './useStickyShowcase';
import { projects } from '../../sections/projects/projects';
import './style.css';

const pad = (value) => String(value).padStart(2, '0');

/**
 * Липкая витрина лучших проектов на главной странице.
 *
 * Высокая обёртка (N экранов) держит внутри себя `position: sticky`-вьюпорт
 * высотой в экран; по мере прокрутки родительской обёртки пользователем
 * непрерывный индекс (0…N-1), посчитанный из геометрии обёртки и вьюпорта,
 * управляет кроссфейдом карточек-изображений, общим инфоблоком (эйброу,
 * заголовок, слоган, год/роль, кнопка-подсказка), активной точкой-индикатором
 * и счётчиком. Направление и скорость смены проекта задаёт сам пользователь —
 * таймера нет, поэтому кнопка паузы (обязательная для автопрокрутки по
 * WCAG 2.2.2) здесь не нужна по конструкции. Сам кроссфейд считает CSS через
 * `--continuous-index`/`--active-index` (см. style.css), а не React state —
 * подробности и обоснование асимметрии между фото и текстом там же.
 *
 * Ссылка на активный проект — один общий узел поверх инфоблока и картинок
 * (см. комментарий к opacity у `.sticky-showcase__info` в style.css про то,
 * почему не по одной на карточку), так что всегда есть ровно одна цель для
 * клика и Tab, синхронная с тем, что видно на экране.
 *
 * При `prefers-reduced-motion: reduce` рендерится статичный фолбэк: те же
 * карточки (уже с собственным заголовком, подсказкой и ссылкой через
 * {@link ShowcasingCard}) друг под другом в обычном потоке документа, без
 * `sticky` и без слушателя скролла.
 *
 * На планшетах, телефонах и тач-экранах (медиа-запрос `TOUCH_LAYOUT_QUERY` в
 * `useStickyShowcase`) вместо липкой витрины — свайп-лента
 * {@link ShowcaseCarousel}: слушатель скролла не подключается, класс на
 * `<body>` не ставится. Reduced motion проверяется раньше: на таче с ним
 * остаётся тот же статичный список. Ветка меняется на лету — при повороте
 * планшета через 1024 px перезагрузка не нужна.
 *
 * Компонент только рендерит: расчёт положения — в `showcasePosition`, скролл,
 * подписки и состояние — в `useStickyShowcase`.
 *
 * @component
 * @example
 * return <StickyShowcase />
 * @returns {JSX.Element} Секция витрины
 */
const StickyShowcase = () => {
  const { t } = useTranslation();

  const bestProjects = useMemo(
    () => projects.filter((item) => item.isBest),
    []
  );
  const count = bestProjects.length;

  const {
    wrapperRef,
    viewportRef,
    stageRef,
    activeIndex,
    prefersReducedMotion,
    isTouchLayout,
    scrollToSegment,
  } = useStickyShowcase({ count });

  if (count === 0) {
    return (
      <div className="sticky-showcase__empty" role="status" aria-live="polite">
        {t('showcasing.emptyMessage')}
      </div>
    );
  }

  if (prefersReducedMotion) {
    return (
      <div className="sticky-showcase sticky-showcase--static">
        <div className="container sticky-showcase__stage--static">
          {bestProjects.map((project) => (
            <div className="sticky-showcase__card--static" key={project.id}>
              <ShowcasingCard
                id={project.id}
                image={project.imgCover}
                tabletImg={project.imgCoverTablet}
                mobileImg={project.imgCoverMobile}
                name={project.title}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isTouchLayout) {
    return <ShowcaseCarousel projects={bestProjects} />;
  }

  const activeProject = bestProjects[activeIndex];

  return (
    <div
      className="sticky-showcase"
      ref={wrapperRef}
      style={{ height: `${count * 100}vh` }}
    >
      <div className="sticky-showcase__viewport" ref={viewportRef}>
        <div
          className="container sticky-showcase__stage"
          role="region"
          aria-label={t('showcasing.regionAriaLabel')}
          ref={stageRef}
          style={{ '--active-index': activeIndex }}
        >
          <div className="sticky-showcase__info">
            <span className="sticky-showcase__eyebrow">
              {t('showcasing.eyebrow', {
                current: pad(activeIndex + 1),
                total: pad(count),
              })}
            </span>
            <h2 className="sticky-showcase__title">{t(activeProject.title)}</h2>
            <p className="sticky-showcase__subtitle">
              {t(activeProject.slogan)}
            </p>
          </div>

          <div className="sticky-showcase__cards">
            {bestProjects.map((project, index) => (
              <div
                key={project.id}
                className={
                  index === activeIndex
                    ? 'sticky-showcase__card sticky-showcase__card--active'
                    : 'sticky-showcase__card'
                }
                style={{ '--card-index': index }}
              >
                <ShowcasingCardPicture
                  image={project.imgCover}
                  tabletImg={project.imgCoverTablet}
                  mobileImg={project.imgCoverMobile}
                  name={project.title}
                />
              </div>
            ))}
          </div>

          <div className="sticky-showcase__footer">
            <div className="sticky-showcase__meta">
              <span>{activeProject.year}</span>
              <span className="sticky-showcase__meta-role">
                {activeProject.role}
              </span>
            </div>

            <span className="sticky-showcase__cta" aria-hidden="true">
              {t('showcasing.viewProject')}
              <MdArrowForward className="sticky-showcase__cta-icon" size={18} />
            </span>
          </div>

          <Link
            to={`/projects#project-${activeProject.id}`}
            className="sticky-showcase__link"
            aria-label={t('showcasing.ariaLabel', {
              project: t(activeProject.title),
            })}
          />
        </div>

        <span className="sticky-showcase__counter" aria-hidden="true">
          {pad(activeIndex + 1)} / {pad(count)}
        </span>

        <div className="sticky-showcase__dots">
          {bestProjects.map((project, index) => (
            <button
              key={project.id}
              type="button"
              className={
                index === activeIndex
                  ? 'sticky-showcase__dot sticky-showcase__dot--active'
                  : 'sticky-showcase__dot'
              }
              aria-current={index === activeIndex}
              aria-label={t('showcasing.dotAriaLabel', {
                project: t(project.title),
              })}
              onClick={() => scrollToSegment(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default StickyShowcase;
