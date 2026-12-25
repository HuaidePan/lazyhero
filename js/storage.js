/* storage.js — localStorage 封装 */
(function () {
  const KEY = 'lazyhero_v1';

  const DEFAULT = {
    character: {
      name: '无名勇者',
      level: 1,
      xp: 0,
      xpToNext: 100,
      tickets: 3,
      equipped: {
        head: null,
        top: 'white_tshirt',
        bottom: 'shorts',
        back: null,
      },
      owned: {
        head: [],
        top: ['white_tshirt'],
        bottom: ['shorts'],
        back: [],
      },
    },
    tasks: [],
    apiKey: '',
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return deepClone(DEFAULT);
      const data = JSON.parse(raw);
      return mergeDefaults(data, DEFAULT);
    } catch (e) {
      return deepClone(DEFAULT);
    }
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function reset() {
    localStorage.removeItem(KEY);
    return deepClone(DEFAULT);
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Ensures newly added fields have defaults even for old save files
  function mergeDefaults(data, defaults) {
    const result = deepClone(defaults);
    for (const key in data) {
      if (data[key] !== null && typeof data[key] === 'object' && !Array.isArray(data[key])) {
        result[key] = mergeDefaults(data[key], defaults[key] || {});
      } else {
        result[key] = data[key];
      }
    }
    return result;
  }

  window.Storage = { load, save, reset };
})();
