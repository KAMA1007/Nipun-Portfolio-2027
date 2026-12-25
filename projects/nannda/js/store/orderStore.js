/** Single source of truth for the order. set() merges a patch and notifies subscribers. */
let state = Object.freeze({ item: null });
const subscribers = new Set();
export const orderStore = {
  get: () => state,
  set(patch) { state = Object.freeze({ ...state, ...patch }); subscribers.forEach((fn) => fn(state)); },
  subscribe(fn) { subscribers.add(fn); return () => subscribers.delete(fn); },
};
