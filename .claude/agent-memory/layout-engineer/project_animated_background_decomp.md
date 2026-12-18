---
name: project-animated-background-decomp
description: AnimatedBackground decomposition — star visuals depend on the exact order of 11 random() draws per star; parity via injected random at several widths; no matchMedia stub needed after useMediaQuery
metadata:
  type: project
---

Найдено в S05-T11 (2026-12-10) при декомпозиции `AnimatedBackground` на `stars.js` + `useStarfield.js`:

- **Вид поля звёзд зависит от точного порядка вызовов `random()` внутри генерации.** На одну звезду их 11: цвет, размер, базовая прозрачность, тип анимации, x, y, дистанция дрейфа, угол, интенсивность пульсации, длительность пульсации, общая длительность. Любая перестановка (даже перестановка полей в объектном литерале, если там вызов) меняет и распределение, и последовательность для следующих звёзд. При рефакторинге генератор сверять с baseline-циклом через инъекцию `random` с одинаковым seed на нескольких ширинах — тест паритета удаляется после прогона.
- **Название ветки перевёрнуто:** `random() > PULSE_PROBABILITY` даёт `'pulse'`, иначе `'drift'`. Не «исправлять» по названию.
- **После перевода reduced motion на `useMediaQuery` подмена `window.matchMedia` в jsdom для этого компонента не нужна:** у `useMediaQuery` есть проверка `typeof window.matchMedia === 'function'`. Это расходится с общей заметкой скила `test` про «AnimatedBackground нужен stub» (она описывает старую реализацию на `useState` + `matchMedia`).
- **`isMobile` читает живой `window.innerWidth` при рендере, а число звёзд — дебаунсенный `windowSize.width` (250 мс).** Так сохранено историческое поведение компонента; не заменять одно на другое «для единообразия».
- DOM-проверка без браузера: `render(<AnimatedBackground />)` в jsdom с подменённым `window.innerWidth` даёт `.star` = `getStarCount(width, 50, 140)`; на 375 (порог) при `disabledOnMobile` возвращается `null`.

**Why:** пиксельное сравнение кадров невозможно — `Math.random()` даёт новые позиции при каждой загрузке, поэтому регрессию вида ловят порядком вызовов и числом звёзд, а не скриншотом.
**How to apply:** любые будущие правки `stars.js`/`useStarfield.js` прогонять тестом паритета генератора и smoke-рендером на 1280/390/375; визуальную приёмку оставлять пользователю. Связано: [[project-jsdom-test-traps]].
