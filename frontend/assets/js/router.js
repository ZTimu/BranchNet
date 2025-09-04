const pages = {
  'home': () => import('./pages/home.js'),
  'jobs.list': () => import('./pages/jobs.list.js'),
  'cv.create': () => import('./pages/create_cv.js'), // ← add this
};

export async function pageInit(key) {
  if (!key || !pages[key]) return;
  const mod = await pages[key]();
  if (typeof mod.init === 'function') mod.init();
}
