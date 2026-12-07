import { createInitialState, normalizeState } from './state.js';

const STORAGE_KEY = 'wishlist-app-v1';

export function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? normalizeState(JSON.parse(saved)) : createInitialState();
  } catch (error) {
    console.warn('Не удалось прочитать сохранённый Wishlist:', error);
    return createInitialState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error('Не удалось сохранить Wishlist:', error);
    return false;
  }
}
