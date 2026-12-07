export const CATEGORIES = {
  tech: { label: 'Техника', icon: '🎧' },
  home: { label: 'Дом и уют', icon: '🏡' },
  books: { label: 'Книги', icon: '📚' },
  style: { label: 'Стиль', icon: '👜' },
  hobby: { label: 'Хобби', icon: '🎨' },
  travel: { label: 'Путешествия', icon: '✈️' },
  other: { label: 'Другое', icon: '✨' }
};

export const PRIORITIES = {
  high: { label: 'Очень хочу', className: 'priority-high' },
  medium: { label: 'Хочу', className: 'priority-medium' },
  low: { label: 'Будет приятно', className: 'priority-low' }
};

export function element(tag, className = '', text = '') {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined && text !== null) item.textContent = String(text);
  return item;
}

export function actionButton(label, action, className = 'button button-quiet') {
  const button = element('button', className, label);
  button.type = 'button';
  button.dataset.action = action;
  return button;
}

export function formatMoney(value) {
  if (value === null || value === undefined || value === '') return 'Цена не указана';
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency', currency: 'RUB', maximumFractionDigits: 0
  }).format(Number(value));
}

export function safeExternalUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export function getCategory(category) {
  return CATEGORIES[category] || CATEGORIES.other;
}

export function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(date);
}
