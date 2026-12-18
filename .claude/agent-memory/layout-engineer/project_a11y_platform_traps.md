---
name: project-a11y-platform-traps
description: Site-wide a11y traps from global CSS — li list-style:none drops list semantics in Safari/VoiceOver (fixed pointwise with role="list" in S05-T06); forced-colors repaints pseudo-element backgrounds (dots vanish)
metadata:
  type: project
---

Ловушки доступности, которые идут от глобальных стилей и платформы (S02-T09, 2026-10-29; обновлено S05-T06, 2026-12-04):

- **`li { list-style: none }` глобально в `main.css`.** Safari с VoiceOver при `list-style: none` перестаёт объявлять `ul` как список. Глобальное правило осознанно не трогают — маркеры не нужны. В S05-T06 `role="list"` добавлен **точечно** на все реальные списки: `about__stats`, `about__tech`, experience/education-списки, `contact__info-list`, `socials`, `nav-list`, `breadcrumbs__list` (раунд 1) и `services__list`, `advantages__list`, `faq__list`, `project-card__tools-list`, `projects__filter-list`, `nav-mobile__list`, `projects__list` (раунд 2). `socials` и `main-footer__list` — один `<ul>` в `SocialList`. Уже были: чипы `AboutCapabilities`, пункты `ResumeCard`. Пустой `faq__list--empty` — `div`, роли не нужны. NVDA и jsdom это не проверяют; браузерная проверка — только через дерево доступности Chromium (роль `list` там есть и без `role`).
- **`forced-colors: active` красит фон псевдоэлемента в Canvas.** В Playwright (`forcedColors: 'active'`) у точки `::before` с `background: Graphite` вычисленный фон — белый, и точка исчезает. Рамка красится в CanvasText. Отсюда приём: в `@media (forced-colors: active)` — `border: 3px solid` плюс `box-sizing: border-box`, и точка остаётся 6 × 6. Так же сделано в `ShowcaseCarousel` и `ResumeCard`.
- **`aria-label` на `dl` (S02-T12).** По ARIA in HTML у `dl` нет роли, и имя на элементе без роли может теряться. Chromium (CDP `Accessibility.getFullAXTree`) отдаёт `dl` ролью `DescriptionList` с именем, axe его не ругает (у `dl` в axe `chromiumRole: list`). Остальные экранные дикторы не проверены.
- **Имена списков стека на /about разведены в S05-T06.** `about.techAriaLabel` (теги под историей) теперь «Технологии, с которыми работаю» / "Technologies I work with"; `aboutCapabilities.ariaLabel` остаётся «Стек технологий» / "Technology stack". В EN имена раньше совпадали дословно. При новом списке с именем сверяй grep по `AriaLabel` во всех словарях.

**Why:** проблемы не видны ни в обычном браузере, ни в тестах. Первая проявляется только на Apple, вторая — только в режиме высокого контраста.
**How to apply:** новый настоящий список — `role="list"` с коротким комментарием; новый декоративный маркер на фоне — правило `forced-colors` и проверка `getComputedStyle(el, '::before')` в контексте с `forcedColors: 'active'`. Связано: [[project-jsdom-test-traps]], [[project-touch-verification]].
