
import {
  CATEGORIES,
  PRIORITIES,
  element,
  actionButton,
  formatMoney,
  safeExternalUrl,
  getCategory,
  formatDate
} from './utils.js';

import { getActiveList } from './state.js';
import { getTheme } from './theme.js';

function makeStat(icon, label, value, caption, extraClass = '') {
  const card = element('article', `stat-card ${extraClass}`);
  const top = element('div', 'stat-top');

  top.append(
    element('span', 'stat-icon', icon),
    element('span', 'stat-label', label)
  );

  card.append(
    top,
    element('strong', 'stat-value', value),
    element('span', 'stat-caption', caption)
  );

  return card;
}

function makeSelect(labelText, name, options, selectedValue) {
  const label = element('label', 'filter-field');

  label.append(element('span', 'filter-label', labelText));

  const select = element('select', 'select-control');
  select.name = name;
  select.dataset.filter = name;

  options.forEach(([value, text]) => {
    const option = element('option', '', text);
    option.value = value;
    option.selected = value === selectedValue;
    select.append(option);
  });

  label.append(select);

  return label;
}

function makeWishCard(wish) {
  const category = getCategory(wish.category);
  const priority = PRIORITIES[wish.priority] || PRIORITIES.medium;

  const card = element('article', 'wish-card');
  card.dataset.wishId = wish.id;
  card.dataset.category = CATEGORIES[wish.category] ? wish.category : 'other';
  card.dataset.status = wish.status;
  card.dataset.search = `${wish.title} ${wish.note} ${category.label}`.toLocaleLowerCase('ru');

  const art = element('div', `wish-art art-${card.dataset.category}`);

  art.append(
    element('span', 'art-orbit orbit-one'),
    element('span', 'art-orbit orbit-two')
  );

  art.append(element('span', 'art-icon', category.code));

  const status = element(
    'span',
    `status-pill ${wish.status === 'purchased' ? 'status-done' : 'status-planned'}`,
    wish.status === 'purchased' ? '✓ Уже есть' : 'В планах'
  );

  art.append(status);

  const content = element('div', 'wish-content');
  const meta = element('div', 'wish-meta');

  meta.append(element('span', 'category-label', category.label));

  const priorityLabel = element(
    'span',
    `priority-label ${priority.className}`,
    priority.label
  );

  meta.append(priorityLabel);

  const title = element('h3', 'wish-title', wish.title);

  const note = element(
    'p',
    'wish-note',
    wish.note || 'Маленькая мечта, которая однажды станет реальностью.'
  );

  const priceRow = element('div', 'wish-price-row');

  priceRow.append(
    element('span', 'price-caption', 'Примерная стоимость'),
    element('strong', 'wish-price', formatMoney(wish.price))
  );

  const footer = element('div', 'wish-footer');
  const link = safeExternalUrl(wish.url);

  if (link) {
    const anchor = element('a', 'text-link', 'Открыть ссылку ↗');

    anchor.href = link;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';

    footer.append(anchor);
  } else {
    footer.append(
      element('span', 'date-caption', `Добавлено ${formatDate(wish.createdAt) || 'недавно'}`)
    );
  }

  const actions = element('div', 'wish-actions');

  const toggle = actionButton(
    wish.status === 'purchased' ? 'Вернуть в планы' : 'Отметить полученным',
    'toggle-wish',
    'button button-soft button-small'
  );

  toggle.dataset.wishId = wish.id;

  const edit = actionButton('Изменить', 'edit-wish', 'icon-action');

  edit.dataset.wishId = wish.id;
  edit.setAttribute('aria-label', `Изменить желание: ${wish.title}`);
  edit.title = 'Изменить';
  edit.textContent = '✎';

  const remove = actionButton(
    'Удалить',
    'delete-wish',
    'icon-action icon-action-danger'
  );

  remove.dataset.wishId = wish.id;
  remove.setAttribute('aria-label', `Удалить желание: ${wish.title}`);
  remove.title = 'Удалить';
  remove.textContent = '×';

  actions.append(toggle, edit, remove);

  content.append(meta, title, note, priceRow, footer, actions);
  card.append(art, content);

  return card;
}

function makeSidebar(state, activeList) {
  const sidebar = element('aside', 'sidebar');
  const brand = element('a', 'brand', '');

  brand.href = '#top';
  brand.append(element('span', 'brand-mark', 'W'));

  const brandText = element('span', 'brand-copy');

  brandText.append(
    element('strong', '', 'WISHLIST'),
    element('small', '', 'PERSONAL ARCHIVE')
  );

  brand.append(brandText);

  const sectionHead = element('div', 'sidebar-section-head');

  sectionHead.append(element('span', 'sidebar-eyebrow', 'МОИ СПИСКИ'));
  sectionHead.append(actionButton('+', 'add-list', 'sidebar-add-button'));

  const nav = element('nav', 'list-nav');

  nav.setAttribute('aria-label', 'Мои списки желаний');

  state.lists.forEach((list, index) => {
    const item = element(
      'button',
      `list-nav-item ${list.id === activeList.id ? 'is-active' : ''}`
    );

    item.type = 'button';
    item.dataset.action = 'select-list';
    item.dataset.listId = list.id;

    const icon = element(
      'span',
      'list-nav-icon',
      String(index + 1).padStart(2, '0')
    );

    const name = element('span', 'list-nav-name', list.name);
    const count = element('span', 'list-nav-count', list.wishes.length);

    item.append(icon, name, count);
    nav.append(item);
  });

  const sidebarBottom = element('div', 'sidebar-bottom');
  const tip = element('div', 'sidebar-tip');

  tip.append(
    element('span', 'tip-sparkle', '✦'),
    element('strong', '', 'Мечтай смелее'),
    element('p', '', 'Большие планы начинаются с маленькой заметки.')
  );

  const storageState = element('div', 'storage-state');

  storageState.append(
    element('span', 'storage-dot'),
    element('span', '', 'Сохранено в этом браузере')
  );

  sidebarBottom.append(tip, storageState);
  sidebar.append(brand, sectionHead, nav, sidebarBottom);

  return sidebar;
}

export function renderApp(root, state, filters) {
  const activeList = getActiveList(state);
  const allWishes = activeList.wishes;

  const purchased = allWishes.filter(
    (wish) => wish.status === 'purchased'
  ).length;

  const planned = allWishes.length - purchased;

  const estimatedTotal = allWishes.reduce(
    (sum, wish) => sum + (wish.price && wish.status !== 'purchased' ? Number(wish.price) : 0),
    0
  );

  const progress = allWishes.length
    ? Math.round((purchased / allWishes.length) * 100)
    : 0;

  const shell = element('div', 'app-shell');
  shell.id = 'top';
  shell.append(makeSidebar(state, activeList));

  const workspace = element('section', 'workspace');
  const topbar = element('div', 'topbar');
  const topbarLabel = element('div', 'topbar-label');

  topbarLabel.append(
    element('span', 'topbar-dot'),
    element('span', '', 'ТВОЁ ПРОСТРАНСТВО ЖЕЛАНИЙ')
  );

  const topbarActions = element('div', 'topbar-actions');
  const isDarkTheme = getTheme() === 'dark';

  const themeButton = actionButton(
    isDarkTheme ? '☀' : '☾',
    'toggle-theme',
    'button button-outline button-small theme-toggle'
  );

  themeButton.setAttribute(
    'aria-label',
    isDarkTheme
      ? 'Включить светлую тему'
      : 'Включить тёмную тему'
  );

  themeButton.setAttribute('aria-pressed', String(isDarkTheme));

  themeButton.title = isDarkTheme
    ? 'Светлая тема'
    : 'Тёмная тема';

  topbarActions.append(themeButton);
  topbarActions.append(
    actionButton('Экспорт списка ↓', 'export-list', 'button button-outline button-small')
  );
  topbarActions.append(element('span', 'profile-avatar', '♡'));

  topbar.append(topbarLabel, topbarActions);

  const hero = element('section', 'hero-panel');
  const heroCopy = element('div', 'hero-copy');

  heroCopy.append(
    element('span', 'eyebrow', 'ОДНА МЕЧТА ЗА ДРУГОЙ'),
    element('h1', 'hero-title', activeList.name),
    element(
      'p',
      'hero-description',
      'Собирай то, что вдохновляет. Хорошие вещи и большие планы заслуживают своего места.'
    )
  );

  const progressWrap = element('div', 'progress-wrap');
  const progressText = element('div', 'progress-text');

  progressText.append(
    element('span', '', `Исполнено ${purchased} из ${allWishes.length}`),
    element('strong', '', `${progress}%`)
  );

  const progressTrack = element('div', 'progress-track');
  const progressFill = element('span', 'progress-fill');

  progressFill.style.width = `${progress}%`;

  progressTrack.append(progressFill);
  progressWrap.append(progressText, progressTrack);
  heroCopy.append(progressWrap);

  const heroAside = element('div', 'hero-aside');
  const heroIllustration = element('div', 'hero-illustration');

  heroIllustration.append(
    element('span', 'hero-heart', 'W')
  );

  heroAside.append(heroIllustration);

  const heroButtons = element('div', 'hero-buttons');

  heroButtons.append(
    actionButton('+ Добавить желание', 'add-wish', 'button button-primary')
  );

  heroButtons.append(
    actionButton('Переименовать', 'rename-list', 'button button-hero-quiet')
  );

  if (state.lists.length > 1) {
    heroButtons.append(
      actionButton(
        'Удалить список',
        'delete-list',
        'button button-hero-quiet button-delete-list'
      )
    );
  }

  heroAside.append(heroButtons);
  hero.append(heroCopy, heroAside);

  const stats = element('section', 'stats-grid');
  stats.setAttribute('aria-label', 'Статистика списка');

  stats.append(
    makeStat('01', 'Всего желаний', allWishes.length, 'в этом списке', 'stat-lilac'),
    makeStat('02', 'В планах', planned, 'ещё впереди', 'stat-peach'),
    makeStat('03', 'Исполнено', purchased, 'уже сбылось', 'stat-mint'),
    makeStat(
      '04',
      'Бюджет мечты',
      formatMoney(estimatedTotal),
      'стоимость желаний в планах',
      'stat-blue'
    )
  );

  const sectionHeader = element('div', 'section-heading');
  const sectionTitle = element('div', 'section-title-wrap');

  sectionTitle.append(
    element('h2', '', 'Твой список'),
    element('span', 'items-count', `${allWishes.length} ${getWord(allWishes.length)}`)
  );

  sectionHeader.append(sectionTitle);

  const filtersBar = element('section', 'filters-bar');
  const searchLabel = element('label', 'search-field');

  searchLabel.setAttribute('aria-label', 'Поиск по желаниям');
  searchLabel.append(element('span', 'search-icon', '⌕'));

  const search = element('input', 'search-input');

  search.type = 'search';
  search.placeholder = 'Найти желание…';
  search.value = filters.search || '';
  search.dataset.filter = 'search';

  searchLabel.append(search);
  filtersBar.append(searchLabel);

  filtersBar.append(
    makeSelect(
      'Категория',
      'category',
      [
        ['all', 'Все категории'],
        ...Object.entries(CATEGORIES).map(([key, value]) => [key, value.label])
      ],
      filters.category || 'all'
    ),
    makeSelect(
      'Статус',
      'status',
      [
        ['all', 'Любой статус'],
        ['planned', 'В планах'],
        ['purchased', 'Исполнено']
      ],
      filters.status || 'all'
    ),
    makeSelect(
      'Сортировка',
      'sort',
      [
        ['recent', 'Сначала новые'],
        ['priority', 'По приоритету'],
        ['price-low', 'Сначала дешевле'],
        ['price-high', 'Сначала дороже'],
        ['title', 'По названию']
      ],
      filters.sort || 'recent'
    )
  );

  let visibleWishes = [...allWishes];

  if (filters.category && filters.category !== 'all') {
    visibleWishes = visibleWishes.filter(
      (wish) => wish.category === filters.category
    );
  }

  if (filters.status && filters.status !== 'all') {
    visibleWishes = visibleWishes.filter(
      (wish) => wish.status === filters.status
    );
  }

  visibleWishes.sort(
    (a, b) => sortWishes(a, b, filters.sort || 'recent')
  );

  const grid = element('div', 'wish-grid');
  grid.id = 'wish-grid';

  visibleWishes.forEach((wish) => {
    grid.append(makeWishCard(wish));
  });

  const empty = element('div', 'empty-state');
  empty.id = 'empty-state';

  empty.append(
    element('span', 'empty-icon', '01'),
    element(
      'h3',
      '',
      allWishes.length ? 'Ничего не нашлось' : 'Здесь пока свободно'
    ),
    element(
      'p',
      '',
      allWishes.length
        ? 'Попробуй изменить поиск или фильтры.'
        : 'Добавь первое желание — пусть список начнёт наполняться приятными планами.'
    )
  );

  if (!allWishes.length) {
    empty.append(
      actionButton('+ Добавить первое желание', 'add-wish', 'button button-primary')
    );
  } else if (visibleWishes.length === 0) {
    empty.hidden = false;
    empty.querySelector('h3').textContent = 'Ничего не нашлось';
    empty.querySelector('p').textContent = 'Попробуй изменить поиск или фильтры.';
  } else {
    empty.hidden = true;
  }

  const listFooter = element('div', 'list-footer');

  listFooter.append(
    element('span', '', 'WISHLIST / PERSONAL COLLECTION'),
    element('span', '', 'PRIVATE ARCHIVE · ДАННЫЕ ХРАНЯТСЯ ЛОКАЛЬНО')
  );

  workspace.append(
    topbar,
    hero,
    stats,
    sectionHeader,
    filtersBar,
    grid,
    empty,
    listFooter
  );

  shell.append(workspace);
  root.replaceChildren(shell);

  applySearch(root, filters.search || '');
}

function getWord(number) {
  const mod10 = number % 10;
  const mod100 = number % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return 'желание';
  }

  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) {
    return 'желания';
  }

  return 'желаний';
}

function sortWishes(a, b, sort) {
  if (sort === 'priority') {
    const rank = { high: 0, medium: 1, low: 2 };
    return rank[a.priority] - rank[b.priority];
  }

  if (sort === 'price-low') {
    return (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY);
  }

  if (sort === 'price-high') {
    return (b.price ?? -1) - (a.price ?? -1);
  }

  if (sort === 'title') {
    return a.title.localeCompare(b.title, 'ru');
  }

  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
}

export function applySearch(root, query) {
  const normalized = query.trim().toLocaleLowerCase('ru');
  const cards = [...root.querySelectorAll('.wish-card')];

  let visible = 0;

  cards.forEach((card) => {
    const matches = !normalized || card.dataset.search.includes(normalized);

    card.hidden = !matches;

    if (matches) {
      visible += 1;
    }
  });

  const empty = root.querySelector('#empty-state');

  if (empty && cards.length > 0) {
    empty.hidden = visible !== 0;

    const heading = empty.querySelector('h3');
    const paragraph = empty.querySelector('p');

    heading.textContent = 'Ничего не нашлось';
    paragraph.textContent = 'Попробуй изменить поисковый запрос или фильтры.';
  }

  const count = root.querySelector('.items-count');

  if (count && cards.length > 0) {
    count.textContent = `${visible} ${getWord(visible)} показано`;
  }
}

function field(labelText, control, hint = '') {
  const wrapper = element('label', 'form-field');

  wrapper.append(
    element('span', 'form-label', labelText),
    control
  );

  if (hint) {
    wrapper.append(element('small', 'form-hint', hint));
  }

  return wrapper;
}

function inputControl(type, name, value, placeholder = '') {
  const input = element('input', 'form-control');

  input.type = type;
  input.name = name;
  input.value = value ?? '';
  input.placeholder = placeholder;

  if (type === 'number') {
    input.min = '0';
    input.step = '1';
  }

  return input;
}

function selectControl(name, choices, current) {
  const select = element('select', 'form-control');

  select.name = name;

  choices.forEach(([value, label]) => {
    const option = element('option', '', label);

    option.value = value;
    option.selected = current === value;

    select.append(option);
  });

  return select;
}

function makeDialog(titleText, subtitle, onClose) {
  const dialog = element('dialog', 'app-dialog');
  const header = element('div', 'dialog-header');
  const heading = element('div', 'dialog-heading');

  heading.append(
    element('span', 'eyebrow', 'WISHLIST'),
    element('h2', '', titleText),
    element('p', '', subtitle)
  );

  const close = element('button', 'dialog-close', '×');

  close.type = 'button';
  close.setAttribute('aria-label', 'Закрыть окно');
  close.addEventListener('click', onClose);

  header.append(heading, close);
  dialog.append(header);

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      onClose();
    }
  });

  dialog.addEventListener('close', () => dialog.remove(), { once: true });

  document.body.append(dialog);
  dialog.showModal();

  return dialog;
}

export function openWishDialog(list, wish, onSave) {
  const isEdit = Boolean(wish);

  let dialog;

  const close = () => dialog.close();

  dialog = makeDialog(
    isEdit ? 'Изменить желание' : 'Новое желание',
    'Заполни пару деталей — остальное мы сохраним.',
    close
  );

  const form = element('form', 'wish-form');

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();

    if (!title) return;

    const saved = onSave({
      title,
      price: data.get('price') === '' ? null : Number(data.get('price')),
      url: String(data.get('url') || '').trim(),
      category: String(data.get('category')),
      priority: String(data.get('priority')),
      status: String(data.get('status')),
      note: String(data.get('note') || '').trim()
    });

    if (saved !== false) {
      close();
    }
  });

  const titleInput = inputControl(
    'text',
    'title',
    wish?.title || '',
    'Например, беспроводные наушники'
  );

  titleInput.required = true;
  titleInput.maxLength = 100;

  const priceInput = inputControl('number', 'price', wish?.price ?? '', '₽');
  const urlInput = inputControl('url', 'url', wish?.url || '', 'https://…');

  const categorySelect = selectControl(
    'category',
    Object.entries(CATEGORIES).map(([key, value]) => [
      key,
      value.label
    ]),
    wish?.category || 'other'
  );

  const prioritySelect = selectControl(
    'priority',
    [
      ['high', 'Очень хочу'],
      ['medium', 'Хочу'],
      ['low', 'Будет приятно']
    ],
    wish?.priority || 'medium'
  );

  const statusSelect = selectControl(
    'status',
    [
      ['planned', 'В планах'],
      ['purchased', 'Уже исполнено']
    ],
    wish?.status || 'planned'
  );

  const note = element('textarea', 'form-control form-textarea');

  note.name = 'note';
  note.rows = 3;
  note.maxLength = 260;
  note.placeholder = 'Почему тебе это хочется?';
  note.value = wish?.note || '';

  const row = element('div', 'form-row');

  row.append(
    field('Категория', categorySelect),
    field('Приоритет', prioritySelect)
  );

  const secondRow = element('div', 'form-row');

  secondRow.append(
    field('Цена, ₽', priceInput, 'Можно оставить пустым.'),
    field('Статус', statusSelect)
  );

  form.append(
    field('Название желания *', titleInput),
    row,
    secondRow,
    field(
      'Ссылка на товар',
      urlInput,
      'Добавляй только адреса сайтов, начинающиеся с http:// или https://.'
    ),
    field('Заметка', note)
  );

  const footer = element('div', 'dialog-footer');

  const cancel = actionButton(
    'Отмена',
    'close-dialog',
    'button button-outline'
  );

  cancel.addEventListener('click', close);

  const submit = element(
    'button',
    'button button-primary',
    isEdit ? 'Сохранить изменения' : 'Добавить желание'
  );

  submit.type = 'submit';

  footer.append(cancel, submit);
  form.append(footer);
  dialog.append(form);

  titleInput.focus();
}

export function openListDialog(list, onSave) {
  const isEdit = Boolean(list);

  let dialog;

  const close = () => dialog.close();

  dialog = makeDialog(
    isEdit ? 'Название списка' : 'Новый список',
    'Разделяй желания по событиям, настроению или планам.',
    close
  );

  const form = element('form', 'wish-form');

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();

    if (!name) return;

    onSave({
      name,
      icon: String(data.get('icon'))
    });

    close();
  });

  const nameInput = inputControl(
    'text',
    'name',
    list?.name || '',
    'Например, Новый год'
  );

  nameInput.required = true;
  nameInput.maxLength = 40;

  const iconSelect = selectControl(
    'icon',
    [
      ['01', '01 — Праздник'],
      ['02', '02 — Дом и уют'],
      ['03', '03 — Путешествия'],
      ['04', '04 — Подарки'],
      ['05', '05 — Важное'],
      ['06', '06 — Разное']
    ],
    list?.icon || '01'
  );

  form.append(
    field('Название списка', nameInput),
    field('Обозначение списка', iconSelect)
  );

  const footer = element('div', 'dialog-footer');

  const cancel = actionButton(
    'Отмена',
    'close-dialog',
    'button button-outline'
  );

  cancel.addEventListener('click', close);

  const submit = element(
    'button',
    'button button-primary',
    isEdit ? 'Сохранить' : 'Создать список'
  );

  submit.type = 'submit';

  footer.append(cancel, submit);
  form.append(footer);
  dialog.append(form);

  nameInput.focus();
}

export function showToast(root, message, kind = 'success') {
  root.querySelector('.toast')?.remove();

  const toast = element('div', `toast toast-${kind}`, message);

  toast.setAttribute('role', 'status');
  root.append(toast);

  window.setTimeout(() => toast.remove(), 2800);
}
