// Chay bo nao cua may o luong rieng de game khong bi giat.
import { createEngine } from './engine.js';
const E = createEngine();
self.onmessage = (e) => { let r = null; try { r = E.think(e.data.o); } catch (x) { r = { error: String(x) }; } self.postMessage({ id: e.data.id, r }); };
