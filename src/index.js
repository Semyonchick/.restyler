import './style/app.scss';
import {mountSprite} from './js/svg-include.js';
import {initLazyModules} from './js/lazy-modules.js';

async function start() {
  try {
    await mountSprite();
  } catch (error) {
    console.error('ReStyler: SVG sprite unavailable', error);
  }
  initLazyModules();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, {once: true});
} else {
  start();
}
