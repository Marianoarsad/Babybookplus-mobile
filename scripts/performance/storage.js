// QA only: every value lives in memory; real preferences and credentials are never read.
const values = new Map([['bb_seen_onboarding', '1'], ['bb_seen_setup_checklist', '1']]);
const storage = {
    getItem: async key => key.startsWith('bb_token') ? 'fixture-session' : values.get(key) ?? (key.startsWith('bb_seen_') ? '1' : null),
    setItem: async (key, value) => { values.set(key, value); },
    removeItem: async key => { values.delete(key); },
    getAllKeys: async () => [...values.keys()],
    multiGet: async keys => Promise.all(keys.map(async key => [key, await storage.getItem(key)])),
    multiSet: async entries => { entries.forEach(([key, value]) => values.set(key, value)); },
    multiRemove: async keys => { keys.forEach(key => values.delete(key)); },
};
export default storage;
export const getItemAsync = storage.getItem;
export const setItemAsync = storage.setItem;
export const deleteItemAsync = storage.removeItem;
