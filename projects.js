const PROJECTS = [
  {
  hidden: false,
  category: 'echo',
  title: 'oflame',
  status: 'live',
  description: 'firmware image editor for snowsky echo & echo mini. edit bitmaps, fonts, and colors, then flash back to device.',
  tags: ['svelte 5', 'sveltekit', 'bun'],
  links: [
    { href: 'https://oflame.reign.fyi', icon: 'fa-solid fa-arrow-up-right-from-square', title: 'open app' },
    { href: 'https://github.com/unitreign/ocean-flame', icon: 'fa-brands fa-github', title: 'view on github' }
  ]
},
{
  hidden: false,
  category: 'echo',
  title: 'spark',
  status: 'live',
  description: 'browser-based theme builder for snowsky echo and echo mini. design button layouts, tune press styles, and export ready-to-use pngs.',
  tags: ['vanilla js', 'canvas api', 'web'],
  links: [
    { href: 'https://spark.reign.fyi/', icon: 'fa-solid fa-arrow-up-right-from-square', title: 'view project' }
  ]
},
{
  hidden: false,
  category: 'xteink',
  title: 'nous',
  status: 'oss',
  description: 'custom firmware fork for the xteink x4 e-ink reader. adds reading stats, auto-sleep, hidden books, batch convert, and more.',
  tags: ['c++', 'esp32', 'firmware'],
  links: [
    { href: 'https://nous.reign.fyi', icon: 'fa-solid fa-arrow-up-right-from-square', title: 'view project' },
    { href: 'https://github.com/unitreign/nous', icon: 'fa-brands fa-github', title: 'view on github' }
  ]
},
  {
  hidden: false,
  category: 'desktop',
  title: 'noir player',
  status: 'oss',
  description: 'dual-video player for switching between two versions of the same film in real time. built on mpv.',
  tags: ['python', 'pyqt6', 'desktop'],
  links: [
    { href: 'https://github.com/unitreign/NoirPlayer', icon: 'fa-brands fa-github', title: 'view on github' }
  ]
  },
  {
    hidden: false,
    category: 'echo',
    title: 'calliope',
    status: 'oss',
    description: 'desktop music sync manager for snowsky echo. handles flac encoding, art resizing, and genre playlists.',
    tags: ['python', 'pyqt6', 'desktop'],
    links: [
      { href: 'https://github.com/unitreign/calliope/releases/', icon: 'fa-solid fa-download', title: 'download' },
      { href: 'https://github.com/unitreign/calliope', icon: 'fa-brands fa-github', title: 'view on github' }
    ]
  },
  {
    hidden: false,
    category: 'web',
    title: 'loomi',
    status: 'live',
    description: 'web lofi companion for chill beats and ambient vibes.',
    tags: ['web', 'radio-api'],
    links: [
      { href: 'https://radio.reign.fyi/', icon: 'fa-solid fa-arrow-up-right-from-square', title: 'listen' }
    ]
  },
  {
    hidden: false,
    category: 'web',
    title: 'reign tools',
    status: 'live',
    description: 'fast browser tools for text and images. no ai, just math and javascript.',
    tags: ['vanilla js', 'canvas api', 'client-side'],
    links: [
      { href: 'https://tools.reign.fyi/', icon: 'fa-solid fa-arrow-up-right-from-square', title: 'view project' }
    ]
  },
  {
    hidden: false,
    category: 'koreader',
    title: 'vocabgrid.koplugin',
    status: 'oss',
    description: 'displays vocabulary builder words in a configurable grid view, with tap-to-lookup and quick word removal.',
    tags: ['lua', 'koreader', 'plugin'],
    links: [
      { href: 'https://github.com/unitreign/vocabgrid.koplugin/', icon: 'fa-brands fa-github', title: 'view on github' }
    ]
  },



  {
    hidden: true,
    category: 'web',
    title: 'commit-palette',
    status: 'live',
    description: 'customizable github contribution graph.',
    tags: ['react', 'github api', 'vercel'],
    links: [
      { href: 'https://commit-palette.vercel.app/', icon: 'fa-solid fa-arrow-up-right-from-square', title: 'view project' }
    ]
  },
  {
    hidden: true,
    category: 'echo',
    title: 'crosspoint-covergen',
    status: 'oss',
    description: 'simple python script for making cover images for Crosspoint firmware.',
    tags: ['python', 'cli', 'image gen'],
    links: [
      { href: 'https://github.com/unitreign/crosspoint-covergen', icon: 'fa-brands fa-github', title: 'view on github' }
    ]
  },
  {
    hidden: true,
    category: 'web',
    title: 'nimbus',
    status: 'wip',
    description: 'turn browser chaos into a visual workspace. capture, connect, and organize on a zoomable canvas.',
    tags: ['chrome extension', 'local-first', 'canvas', 'keyboard-first'],
    links: []
  },
];

const CATEGORY_LABELS = {
  echo: 'snowsky echo',
  xteink: 'xteink',
  desktop: 'desktop',
  web: 'web',
  koreader: 'koreader plugins'
};

// Controls the left-to-right order of category filter pills.
// Reorder this list to change the sort — independent of project array order.
const CATEGORY_ORDER = ['echo', 'xteink', 'koreader', 'desktop', 'web'];

let activeCategory = 'all';
let searchQuery = '';

function projectMatchesSearch(p, query) {
  if (!query) return true;
  const haystack = [p.title, p.description, p.category, ...p.tags].join(' ').toLowerCase();
  return haystack.includes(query);
}

function renderProjectList() {
  const wrap = document.querySelector('.projects-wrap');
  if (!wrap) return;
  wrap.innerHTML = '';

  const query = searchQuery.trim().toLowerCase();
  const visible = PROJECTS.filter(p =>
    !p.hidden &&
    (activeCategory === 'all' || p.category === activeCategory) &&
    projectMatchesSearch(p, query)
  );

  if (visible.length === 0) {
    wrap.innerHTML = '<div class="project no-results"><div class="proj-info"><p>no projects match.</p></div></div>';
    return;
  }

  visible.forEach((p, i) => {
    const div = document.createElement('div');
    div.className = 'project';

    const num = String(i + 1).padStart(2, '0');
    const categoryLabel = CATEGORY_LABELS[p.category] || p.category;
    const tagsHtml  = p.tags.map(t => `<span class="tag">${t}</span>`).join('');
    const linksHtml = p.links.map(l =>
      `<a href="${l.href}" class="project-link" target="_blank" title="${l.title}"><i class="${l.icon}"></i></a>`
    ).join('');

    div.innerHTML = `
      <span class="proj-num">${num}</span>
      <div class="proj-info">
        <h3>${p.title}<span class="proj-status ${p.status}">${p.status}</span><span class="proj-category">${categoryLabel}</span></h3>
        <p>${p.description}</p>
        <div class="tags">${tagsHtml}</div>
      </div>
      <div class="meta">${linksHtml}</div>
    `;

    wrap.appendChild(div);
  });
}

function closeCategoryDropdown() {
  const dropdown = document.getElementById('categoryDropdown');
  const toggle = document.getElementById('categoryToggle');
  if (dropdown) dropdown.hidden = true;
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
}

function renderCategoryDropdown() {
  const dropdown = document.getElementById('categoryDropdown');
  if (!dropdown) return;
  dropdown.innerHTML = '';

  const present = new Set(PROJECTS.filter(p => !p.hidden).map(p => p.category));
  const categories = ['all', ...CATEGORY_ORDER.filter(c => present.has(c))];

  categories.forEach(cat => {
    const isActive = cat === activeCategory;
    const label = cat === 'all' ? 'all' : (CATEGORY_LABELS[cat] || cat);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'category-option' + (isActive ? ' active' : '');
    btn.innerHTML = `<span class="dot">${isActive ? '•' : ''}</span>${label}`;
    btn.addEventListener('click', () => {
      activeCategory = cat;
      renderCategoryDropdown();
      renderProjectList();
      closeCategoryDropdown();
    });
    dropdown.appendChild(btn);
  });
}

const searchInput = document.getElementById('projectSearch');
if (searchInput) {
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    renderProjectList();
  });
}

const categoryToggle = document.getElementById('categoryToggle');
const categoryDropdown = document.getElementById('categoryDropdown');
if (categoryToggle && categoryDropdown) {
  categoryToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = !categoryDropdown.hidden;
    if (isOpen) {
      closeCategoryDropdown();
    } else {
      categoryDropdown.hidden = false;
      categoryToggle.setAttribute('aria-expanded', 'true');
    }
  });

  document.addEventListener('click', (e) => {
    if (!categoryDropdown.hidden && !categoryDropdown.contains(e.target) && e.target !== categoryToggle) {
      closeCategoryDropdown();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCategoryDropdown();
  });
}

renderCategoryDropdown();
renderProjectList();
