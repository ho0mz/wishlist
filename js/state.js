export function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createInitialState() {
  const birthdayId = 'list-birthday';
  const homeId = 'list-home';
  const travelId = 'list-travel';
  const now = new Date().toISOString();

  return {
    activeListId: birthdayId,
    lists: [
      {
        id: birthdayId,
        name: 'День рождения',
        icon: '01',
        createdAt: now,
        wishes: [
          {
            id: createId(), title: 'Наушники с шумоподавлением',
            note: 'Для музыки, прогулок и спокойной работы.', price: 24990,
            url: '', category: 'tech', priority: 'high', status: 'planned', createdAt: now
          },
          {
            id: createId(), title: 'Книга «Дизайн привычных вещей»',
            note: 'Хочу наконец прочитать от корки до корки.', price: 1450,
            url: '', category: 'books', priority: 'medium', status: 'planned', createdAt: now
          },
          {
            id: createId(), title: 'Керамическая кружка',
            note: 'Большая, уютная и желательно ручной работы.', price: 1800,
            url: '', category: 'home', priority: 'low', status: 'purchased', createdAt: now
          },
          {
            id: createId(), title: 'Набор для рисования',
            note: 'Чтобы чаще находить время для творчества.', price: 3200,
            url: '', category: 'hobby', priority: 'medium', status: 'planned', createdAt: now
          }
        ]
      },
      {
        id: homeId,
        name: 'Дом и уют',
        icon: '02',
        createdAt: now,
        wishes: [
          {
            id: createId(), title: 'Мягкий плед', note: 'Тёплый, нейтрального оттенка.',
            price: 2900, url: '', category: 'home', priority: 'high', status: 'planned', createdAt: now
          },
          {
            id: createId(), title: 'Настольная лампа', note: 'Для уютного вечернего света.',
            price: 4100, url: '', category: 'home', priority: 'medium', status: 'planned', createdAt: now
          }
        ]
      },
      {
        id: travelId,
        name: 'Места, куда хочу',
        icon: '03',
        createdAt: now,
        wishes: [
          {
            id: createId(), title: 'Поездка к морю', note: 'Несколько дней без спешки и расписания.',
            price: 35000, url: '', category: 'travel', priority: 'high', status: 'planned', createdAt: now
          }
        ]
      }
    ]
  };
}

export function normalizeState(value) {
  if (!value || !Array.isArray(value.lists)) return createInitialState();

  const lists = value.lists
    .filter((list) => list && typeof list.id === 'string')
    .map((list) => ({
      id: list.id,
      name: typeof list.name === 'string' && list.name.trim() ? list.name.trim() : 'Мой список',
      icon: typeof list.icon === 'string' ? list.icon : '01',
      createdAt: list.createdAt || new Date().toISOString(),
      wishes: Array.isArray(list.wishes)
        ? list.wishes.filter((wish) => wish && typeof wish.id === 'string').map((wish) => ({
            id: wish.id,
            title: typeof wish.title === 'string' ? wish.title : 'Без названия',
            note: typeof wish.note === 'string' ? wish.note : '',
            price: wish.price !== null && wish.price !== undefined && wish.price !== '' && Number.isFinite(Number(wish.price)) ? Number(wish.price) : null,
            url: typeof wish.url === 'string' ? wish.url : '',
            category: typeof wish.category === 'string' ? wish.category : 'other',
            priority: ['high', 'medium', 'low'].includes(wish.priority) ? wish.priority : 'medium',
            status: wish.status === 'purchased' ? 'purchased' : 'planned',
            createdAt: wish.createdAt || new Date().toISOString()
          }))
        : []
    }));

  if (lists.length === 0) return createInitialState();
  const activeListId = lists.some((list) => list.id === value.activeListId)
    ? value.activeListId
    : lists[0].id;

  return { activeListId, lists };
}

export function getActiveList(state) {
  return state.lists.find((list) => list.id === state.activeListId) || state.lists[0];
}
