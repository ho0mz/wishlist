const THEME_STORAGE_KEY = 'wishlist-theme-v2';
const DEFAULT_THEME = 'dark';

export function getTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

    return savedTheme === 'dark' || savedTheme === 'light'
      ? savedTheme
      : DEFAULT_THEME;
  } catch (error) {
    console.warn('Не удалось прочитать настройку темы:', error);
    return DEFAULT_THEME;
  }
}

export function applyTheme(theme = getTheme()) {
  const safeTheme = theme === 'dark' ? 'dark' : 'light';

  document.documentElement.dataset.theme = safeTheme;

  const themeColor = document.querySelector(
    'meta[name="theme-color"]'
  );

  if (themeColor) {
    themeColor.setAttribute(
      'content',
      safeTheme === 'dark' ? '#17151f' : '#f6f3ee'
    );
  }

  return safeTheme;
}

export function toggleTheme() {
  const currentTheme =
    document.documentElement.dataset.theme || getTheme();

  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

  applyTheme(nextTheme);

  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch (error) {
    console.warn('Не удалось сохранить настройку темы:', error);
  }

  return nextTheme;
}
