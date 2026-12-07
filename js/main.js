import { loadState, saveState } from './storage.js';
import { createId, getActiveList } from './state.js';
import { renderApp, applySearch, openWishDialog, openListDialog, showToast } from './ui.js';
import { safeExternalUrl } from './utils.js';
import { applyTheme, toggleTheme } from './theme.js';

const app = document.querySelector('#app');
const state = loadState();
const filters = { search: '', category: 'all', status: 'all', sort: 'recent' };
let pendingToast = '';
let pendingToastKind = 'success';

function persist(message = '') {
  const saved = saveState(state);
  if (!saved) {
    pendingToast = 'Не удалось сохранить данные. Проверь свободное место браузера.';
    pendingToastKind = 'error';
  } else if (message) {
    pendingToast = message;
    pendingToastKind = 'success';
  }
}

function refresh() {
  renderApp(app, state, filters);
  if (pendingToast) {
    showToast(app, pendingToast, pendingToastKind);
    pendingToast = '';
  }
}

function resetFilters() {
  filters.search = '';
  filters.category = 'all';
  filters.status = 'all';
  filters.sort = 'recent';
}

function addWish() {
  const list = getActiveList(state);
  openWishDialog(list, null, (values) => {
    if (values.url && !safeExternalUrl(values.url)) {
      showToast(app, 'Ссылка должна начинаться с http:// или https://', 'error');
      return false;
    }
    list.wishes.unshift({ ...values, id: createId(), createdAt: new Date().toISOString() });
    persist('Желание добавлено в список');
    refresh();
    return true;
  });
}

function editWish(id) {
  const list = getActiveList(state);
  const wish = list.wishes.find((item) => item.id === id);
  if (!wish) return;
  openWishDialog(list, wish, (values) => {
    if (values.url && !safeExternalUrl(values.url)) {
      showToast(app, 'Ссылка должна начинаться с http:// или https://', 'error');
      return false;
    }
    Object.assign(wish, values);
    persist('Изменения сохранены');
    refresh();
    return true;
  });
}

function addList() {
  openListDialog(null, (values) => {
    const list = { id: createId(), ...values, createdAt: new Date().toISOString(), wishes: [] };
    state.lists.push(list);
    state.activeListId = list.id;
    resetFilters();
    persist('Новый список создан');
    refresh();
  });
}

function renameList() {
  const list = getActiveList(state);
  openListDialog(list, (values) => {
    Object.assign(list, values);
    persist('Название списка обновлено');
    refresh();
  });
}

function exportList() {
  const list = getActiveList(state);
  const content = JSON.stringify({ exportedAt: new Date().toISOString(), list }, null, 2);
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `wishlist-${slugify(list.name)}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  showToast(app, 'Копия списка скачана');
}

function slugify(value) {
  return value.toLocaleLowerCase('ru').replace(/[^a-zа-я0-9]+/gi, '-').replace(/^-|-$/g, '') || 'list';
}

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, listId, wishId } = button.dataset;
  if (action === 'toggle-theme') {
  const theme = toggleTheme();

  refresh();

  showToast(
    app,
    theme === 'dark'
      ? 'Включена тёмная тема'
      : 'Включена светлая тема'
  );

  return;
}
  const list = getActiveList(state);

  if (action === 'select-list') {
    state.activeListId = listId;
    resetFilters();
    refresh();
    return;
  }
  if (action === 'add-list') return addList();
  if (action === 'rename-list') return renameList();
  if (action === 'add-wish') return addWish();
  if (action === 'export-list') return exportList();
  if (action === 'edit-wish') return editWish(wishId);
  if (action === 'delete-wish') {
    const wish = list.wishes.find((item) => item.id === wishId);
    if (!wish || !window.confirm(`Удалить желание «${wish.title}»?`)) return;
    list.wishes = list.wishes.filter((item) => item.id !== wishId);
    persist('Желание удалено');
    refresh();
    return;
  }
  if (action === 'toggle-wish') {
    const wish = list.wishes.find((item) => item.id === wishId);
    if (!wish) return;
    wish.status = wish.status === 'purchased' ? 'planned' : 'purchased';
    persist(
  wish.status === 'purchased'
    ? 'Желание отмечено как исполненное'
    : 'Желание снова в планах'
);
    refresh();
    return;
  }
  if (action === 'delete-list') {
    if (state.lists.length === 1) {
      showToast(app, 'Нельзя удалить последний список', 'error');
      return;
    }
    if (!window.confirm(`Удалить список «${list.name}» вместе со всеми желаниями?`)) return;
    state.lists = state.lists.filter((item) => item.id !== list.id);
    state.activeListId = state.lists[0].id;
    resetFilters();
    persist('Список удалён');
    refresh();
  }
});

app.addEventListener('input', (event) => {
  if (event.target.matches('[data-filter="search"]')) {
    filters.search = event.target.value;
    applySearch(app, filters.search);
  }
});

app.addEventListener('change', (event) => {
  const filter = event.target.dataset.filter;
  if (!filter || filter === 'search') return;
  filters[filter] = event.target.value;
  refresh();
});

applyTheme();
refresh();
