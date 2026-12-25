const loaders = import.meta.glob('./modules/*.js');
const loading = new WeakSet();

async function load(element) {
  if (element.dataset.moduleLoaded !== undefined || loading.has(element)) return;

  const key = `./modules/${element.dataset.module}.js`;
  const loader = loaders[key];
  if (!loader) throw new Error(`Unknown lazy module: ${element.dataset.module}`);

  loading.add(element);
  try {
    const module = await loader();
    await module.default?.(element);
    element.dataset.moduleLoaded = '';
  } finally {
    loading.delete(element);
  }
}

function startModule(element) {
  load(element).catch(error => console.error(`ReStyler: module ${element.dataset.module} failed`, error));
}

export function initLazyModules(root = document) {
  const elements = [...root.querySelectorAll('[data-module]')];
  const immediate = elements.filter(element => !element.hasAttribute('data-module-lazy'));
  immediate.forEach(startModule);

  const deferred = elements.filter(element => element.hasAttribute('data-module-lazy'));
  if (!deferred.length) return;
  if (typeof IntersectionObserver === 'undefined') {
    deferred.forEach(startModule);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
      observer.unobserve(entry.target);
      startModule(entry.target);
    });
  }, {rootMargin: '200px'});
  deferred.forEach(element => observer.observe(element));
}
