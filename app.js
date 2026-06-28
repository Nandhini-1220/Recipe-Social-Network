/* ============================
   Recipe Social Network
   Vanilla JS + Local Storage
   ============================ */

const STORAGE_KEYS = {
  recipes: 'rsn_recipes_v1',
  likes: 'rsn_likes_v1',
  saved: 'rsn_saved_v1',
};

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Desserts', 'Drinks'];

const PLACEHOLDER_IMAGE_SET = [
  'https://images.unsplash.com/photo-1528712306091-ed0763094c98?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1466637574441-749b8f19452f?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80'
];

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function safeParseJSON(value, fallback) {
  try { return JSON.parse(value); } catch { return fallback; }
}

function loadJSON(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  return safeParseJSON(raw, fallback);
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function normalizeIngredientLine(line) {
  const cleaned = String(line).replace(/^[-*\d.\)\(\s]+/, '').trim();
  return cleaned;
}

function normalizeStepsLine(line) {
  const cleaned = String(line).replace(/^[-*\d.\)\(\s]+/, '').trim();
  return cleaned;
}

function getDefaultRecipes() {
  /**
   * Seed data: recipes are immutable-ish demo items; likes/saved stored separately.
   */
  const seed = [
    {
      id: 'r1',
      name: 'Golden Avocado Toast',
      category: 'Breakfast',
      time: 12,
      description: 'Creamy avocado, lemon zest, and a sprinkle of chili flakes.',
      image: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80',
      ingredients: [
        '2 slices sourdough',
        '1 ripe avocado',
        '1 tbsp olive oil',
        '1 tsp lemon juice',
        'Chili flakes',
        'Salt & pepper'
      ],
      steps: [
        'Toast the sourdough until golden.',
        'Mash avocado with olive oil, lemon juice, salt, and pepper.',
        'Spread onto toast and finish with chili flakes.'
      ],
    },
    {
      id: 'r2',
      name: 'Creamy Tomato Basil Soup',
      category: 'Lunch',
      time: 30,
      description: 'Silky tomato soup with fresh basil aroma.',
      image: 'https://images.unsplash.com/photo-1471187983836-2b8f1f8a5a6f?auto=format&fit=crop&w=1200&q=80',
      ingredients: [
        '2 tbsp olive oil',
        '1 onion, diced',
        '3 cloves garlic',
        '1 can crushed tomatoes',
        '1 cup vegetable broth',
        '1/2 cup cream (optional)',
        'Fresh basil',
        'Salt & pepper'
      ],
      steps: [
        'Sauté onion in olive oil until soft.',
        'Add garlic for 30 seconds, then stir in tomatoes and broth.',
        'Simmer 15 minutes and blend until smooth.',
        'Stir in cream (optional), season, and top with basil.'
      ],
    },
    {
      id: 'r3',
      name: 'Lemon Garlic Salmon',
      category: 'Dinner',
      time: 25,
      description: 'Bright lemon and garlic with a tender, flaky finish.',
      image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1200&q=80',
      ingredients: [
        '2 salmon fillets',
        '2 tbsp olive oil',
        '3 cloves garlic, minced',
        '1 lemon (zest + juice)',
        'Salt & pepper',
        'Parsley (optional)'
      ],
      steps: [
        'Preheat oven to 200°C / 400°F.',
        'Rub salmon with oil, garlic, lemon zest, salt, and pepper.',
        'Bake 12–15 minutes until cooked through.',
        'Finish with lemon juice and parsley.'
      ],
    },
    {
      id: 'r4',
      name: 'Chocolate Brownie Bites',
      category: 'Desserts',
      time: 22,
      description: 'Fudgy, bite-sized brownies with a crackly top.',
      image: 'https://images.unsplash.com/photo-1541783245831-4c0f7f7a5b1e?auto=format&fit=crop&w=1200&q=80',
      ingredients: [
        '1/2 cup melted butter',
        '1/2 cup sugar',
        '2 eggs',
        '1/3 cup cocoa powder',
        '1/2 cup flour',
        'Chocolate chips'
      ],
      steps: [
        'Whisk sugar and eggs until glossy.',
        'Mix in cocoa, flour, and melted butter.',
        'Fold in chocolate chips, then portion into a lined tray.',
        'Bake until edges set and centers are fudgy.'
      ],
    },
    {
      id: 'r5',
      name: 'Refreshing Mango Mocktail',
      category: 'Drinks',
      time: 8,
      description: 'A tropical, bubbly sip with citrus brightness.',
      image: 'https://images.unsplash.com/photo-1527169402691-a3fbad1cf1ce?auto=format&fit=crop&w=1200&q=80',
      ingredients: [
        '1 cup mango puree',
        '1 tbsp lime juice',
        '1 tbsp honey (optional)',
        'Sparkling water',
        'Ice',
        'Mint'
      ],
      steps: [
        'Stir mango puree with lime juice and honey.',
        'Fill glasses with ice.',
        'Pour in mango mixture and top with sparkling water.',
        'Garnish with mint and serve cold.'
      ],
    },
    {
      id: 'r6',
      name: 'Hearty Veggie Stir-Fry',
      category: 'Dinner',
      time: 20,
      description: 'Colorful vegetables tossed in a savory soy-ginger glaze.',
      image: 'https://images.unsplash.com/photo-1543353071-873f17a7a088?auto=format&fit=crop&w=1200&q=80',
      ingredients: [
        '1 tbsp sesame oil',
        '1 bell pepper, sliced',
        '1 cup broccoli florets',
        '1 carrot, julienned',
        '2 tbsp soy sauce',
        '1 tsp ginger',
        '1 clove garlic',
        'Cooked rice (optional)'
      ],
      steps: [
        'Heat sesame oil in a pan until shimmering.',
        'Stir-fry vegetables until crisp-tender.',
        'Add soy sauce, ginger, and garlic; toss to coat.',
        'Serve with rice if desired.'
      ],
    },
  ];

  // Ensure each recipe has stable arrays.
  return seed.map(r => ({
    ...r,
    image: r.image || PLACEHOLDER_IMAGE_SET[Math.floor(Math.random() * PLACEHOLDER_IMAGE_SET.length)],
    ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
    steps: Array.isArray(r.steps) ? r.steps : [],
  }));
}

function getLikesState() {
  // likes: { [recipeId]: number }
  return loadJSON(STORAGE_KEYS.likes, {});
}

function setLikesState(v) {
  saveJSON(STORAGE_KEYS.likes, v);
}

function getSavedState() {
  // saved: Set-like stored as array
  return new Set(loadJSON(STORAGE_KEYS.saved, []));
}

function setSavedState(set) {
  saveJSON(STORAGE_KEYS.saved, Array.from(set));
}

function getRecipesState() {
  return loadJSON(STORAGE_KEYS.recipes, null);
}

function setRecipesState(recipes) {
  saveJSON(STORAGE_KEYS.recipes, recipes);
}

function ensureSeedData() {
  const recipes = getRecipesState();
  if (!recipes || !Array.isArray(recipes) || recipes.length === 0) {
    setRecipesState(getDefaultRecipes());
  }
}

let recipes = [];
let likes = {};
let saved = new Set();

let activeCategory = 'All';
let searchQuery = '';

const el = {
  recipeGrid: document.getElementById('recipeGrid'),
  savedGrid: document.getElementById('savedGrid'),
  emptyState: document.getElementById('emptyState'),
  emptySaved: document.getElementById('emptySaved'),
  resultsMeta: document.getElementById('resultsMeta'),

  searchInput: document.getElementById('searchInput'),
  searchBtn: document.getElementById('searchBtn'),

  statCount: document.getElementById('statCount'),
  statSaved: document.getElementById('statSaved'),
  statLikes: document.getElementById('statLikes'),

  chips: document.querySelectorAll('.chip'),

  addForm: document.getElementById('addForm'),
  fillExampleBtn: document.getElementById('fillExampleBtn'),

  modalOverlay: document.getElementById('modalOverlay'),
  modalClose: document.getElementById('modalClose'),
  modalImage: document.getElementById('modalImage'),
  modalTitle: document.getElementById('modalTitle'),
  modalTime: document.getElementById('modalTime'),
  modalCategory: document.getElementById('modalCategory'),
  modalDesc: document.getElementById('modalDesc'),
  modalLikeBtn: document.getElementById('modalLikeBtn'),
  modalLikeCount: document.getElementById('modalLikeCount'),
  modalSaveBtn: document.getElementById('modalSaveBtn'),
  modalIngredients: document.getElementById('modalIngredients'),
  modalSteps: document.getElementById('modalSteps'),

  clearAllBtn: document.getElementById('clearAllBtn'),
};

function computeTotalLikes() {
  return Object.values(likes).reduce((sum, n) => sum + (Number(n) || 0), 0);
}

function updateHeroStats() {
  el.statCount.textContent = String(recipes.length);
  el.statSaved.textContent = String(saved.size);
  el.statLikes.textContent = String(computeTotalLikes());
}

function recipeMatches(recipe) {
  const matchesCategory = activeCategory === 'All' ? true : recipe.category === activeCategory;

  if (!matchesCategory) return false;

  if (!searchQuery.trim()) return true;
  const q = searchQuery.trim().toLowerCase();

  const inText = [
    recipe.name,
    recipe.description,
    recipe.category,
    ...(recipe.ingredients || []),
  ].join(' ').toLowerCase();

  return inText.includes(q);
}

function formatTime(time) {
  const t = Number(time) || 0;
  return `${t} min`;
}

function getCardLikeCount(recipeId) {
  return Number(likes[recipeId] || 0);
}

function isSaved(recipeId) {
  return saved.has(recipeId);
}

function setLike(recipeId, nextCount) {
  likes[recipeId] = Math.max(0, Number(nextCount) || 0);
  setLikesState(likes);
}

function toggleLike(recipeId) {
  const current = getCardLikeCount(recipeId);
  // Like toggles: if already liked, decrease to minimum (simulate toggle).
  // Since we don't store liked boolean per recipe, we use count > 0 as liked.
  const next = current > 0 ? 0 : current + 1;
  setLike(recipeId, next);
}

function toggleSaved(recipeId) {
  if (saved.has(recipeId)) saved.delete(recipeId);
  else saved.add(recipeId);
  setSavedState(saved);
}

function createRecipeCard(recipe) {
  const likeCount = getCardLikeCount(recipe.id);
  const likedOn = likeCount > 0;
  const savedOn = isSaved(recipe.id);

  const cardImg = (recipe.image && String(recipe.image).trim()) ? String(recipe.image).trim() : PLACEHOLDER_IMAGE_SET[0];


  const card = document.createElement('article');
  card.className = 'card';
  card.dataset.id = recipe.id;

  card.innerHTML = `
    <div class="card__media">
      <img class="card__img" src="${escapeAttr(cardImg)}" alt="${escapeAttr(recipe.name)}" loading="lazy" onerror="this.onerror=null;this.src='${escapeAttr(PLACEHOLDER_IMAGE_SET[0])}';" />

      <div class="card__badge">${escapeHtml(recipe.category)}</div>
    </div>

    <div class="card__body">
      <h3 class="card__title">${escapeHtml(recipe.name)}</h3>
      <div class="card__meta">
        <span>⏱️ ${escapeHtml(formatTime(recipe.time))}</span>
      </div>
      <p class="card__desc">${escapeHtml(recipe.description)}</p>

      <div class="card__actions">
        <button class="btn btn--like ${likedOn ? 'is-on' : ''}" type="button" data-action="like" aria-pressed="${likedOn}">
          ❤️ Like <span class="likeCount">${likeCount}</span>
        </button>
        <button class="btn btn--save ${savedOn ? 'is-on' : ''}" type="button" data-action="save" aria-pressed="${savedOn}">
          🔖 Save
        </button>
        <button class="btn btn--primary" type="button" data-action="view">View Recipe</button>
      </div>
    </div>
  `;

  card.addEventListener('click', (e) => {
    const target = e.target.closest('button[data-action]');
    if (!target) return;

    const action = target.dataset.action;
    if (action === 'view') openModal(recipe.id);
    if (action === 'like') {
      toggleLike(recipe.id);
      renderAll();
    }
    if (action === 'save') {
      toggleSaved(recipe.id);
      renderAll();
    }
  });

  return card;
}

function renderRecipeGrid() {
  const filtered = recipes.filter(recipeMatches);
  const frag = document.createDocumentFragment();

  for (const r of filtered) frag.appendChild(createRecipeCard(r));
  el.recipeGrid.innerHTML = '';
  el.recipeGrid.appendChild(frag);

  el.emptyState.hidden = filtered.length !== 0 ? true : false;

  const catLabel = activeCategory === 'All' ? 'All categories' : activeCategory;
  const q = searchQuery.trim();
  el.resultsMeta.textContent = q ? `${filtered.length} result(s) for “${q}” • ${catLabel}` : `${filtered.length} recipe(s) • ${catLabel}`;
}

function renderSavedGrid() {
  const savedRecipes = recipes.filter(r => saved.has(r.id));
  const frag = document.createDocumentFragment();
  for (const r of savedRecipes) frag.appendChild(createRecipeCard(r));

  el.savedGrid.innerHTML = '';
  el.savedGrid.appendChild(frag);

  el.emptySaved.hidden = savedRecipes.length !== 0 ? true : false;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"')
    .replaceAll("'", '&#039;');
}

function escapeAttr(str) {
  return escapeHtml(str).replaceAll('`', '&#096;');
}

function openModal(recipeId) {
  const recipe = recipes.find(r => r.id === recipeId);
  if (!recipe) return;

  // Fix broken/missing images by falling back to a valid placeholder.
  // Use a deterministic placeholder so it loads even if the provided URL is blocked.
  const fallbackImg = PLACEHOLDER_IMAGE_SET[0];
  const img = (recipe.image && String(recipe.image).trim()) ? String(recipe.image).trim() : fallbackImg;

  // If the URL is blocked/invalid, swap to a known-good placeholder.
  el.modalImage.onerror = () => {
    el.modalImage.onerror = null;
    el.modalImage.src = fallbackImg;
  };

  el.modalImage.src = img;



  el.modalImage.alt = recipe.name;
  el.modalTitle.textContent = recipe.name;
  el.modalTime.textContent = `⏱️ ${formatTime(recipe.time)}`;
  el.modalCategory.textContent = `🏷️ ${recipe.category}`;
  el.modalDesc.textContent = recipe.description;

  el.modalLikeCount.textContent = String(getCardLikeCount(recipe.id));

  const likedOn = getCardLikeCount(recipe.id) > 0;
  el.modalLikeBtn.classList.toggle('is-on', likedOn);
  el.modalLikeBtn.setAttribute('aria-pressed', String(likedOn));

  const savedOn = isSaved(recipe.id);
  el.modalSaveBtn.classList.toggle('is-on', savedOn);
  el.modalSaveBtn.setAttribute('aria-pressed', String(savedOn));

  el.modalIngredients.innerHTML = (recipe.ingredients || []).map(i => `<li>${escapeHtml(i)}</li>`).join('');
  el.modalSteps.innerHTML = (recipe.steps || []).map(s => `<li>${escapeHtml(s)}</li>`).join('');

  // Ensure modal is opened explicitly (hidden by default in HTML)
  el.modalOverlay.hidden = false;
  el.modalOverlay.classList.add('is-open');
  document.body.style.overflow = 'hidden';


  // Store currently open id
  el.modalOverlay.dataset.recipeId = recipe.id;
}

function closeModal() {
  el.modalOverlay.hidden = true;
  el.modalOverlay.classList.remove('is-open');
  el.modalOverlay.dataset.recipeId = '';
  document.body.style.overflow = '';
}


function modalSyncButtons() {
  const id = el.modalOverlay.dataset.recipeId;
  if (!id) return;
  const likedOn = getCardLikeCount(id) > 0;
  const savedOn = isSaved(id);

  el.modalLikeBtn.classList.toggle('is-on', likedOn);
  el.modalLikeBtn.setAttribute('aria-pressed', String(likedOn));

  el.modalSaveBtn.classList.toggle('is-on', savedOn);
  el.modalSaveBtn.setAttribute('aria-pressed', String(savedOn));

  el.modalLikeCount.textContent = String(getCardLikeCount(id));
}

function renderAll() {
  updateHeroStats();
  renderRecipeGrid();
  renderSavedGrid();
}

function initCategories() {
  el.chips.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.category;
      activeCategory = cat;
      el.chips.forEach(b => b.classList.toggle('chip--active', b.dataset.category === cat));
      renderRecipeGrid();
      // saved grid should remain unchanged; but stats might. renderAll keeps consistent.
      updateHeroStats();
      renderSavedGrid();
    });
  });
}

function initSearch() {
  const run = () => {
    searchQuery = el.searchInput.value || '';
    renderRecipeGrid();
    updateHeroStats();
    renderSavedGrid();
  };

  el.searchBtn.addEventListener('click', run);
  el.searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') run();
  });
}

function parseMultilineField(value) {
  return String(value)
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);
}

function initAddRecipe() {
  el.addForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const fd = new FormData(el.addForm);
    const name = String(fd.get('name') || '').trim();
    const category = String(fd.get('category') || 'Breakfast');
    const time = Number(fd.get('time') || 0);
    const description = String(fd.get('description') || '').trim();
    const image = String(fd.get('image') || '').trim();

    const ingredientsRaw = fd.get('ingredients') || '';
    const stepsRaw = fd.get('steps') || '';

    const ingredients = parseMultilineField(ingredientsRaw)
      .map(normalizeIngredientLine)
      .filter(Boolean);

    const steps = parseMultilineField(stepsRaw)
      .map(normalizeStepsLine)
      .filter(Boolean);

    if (!name || !description || !time || !ingredients.length || !steps.length) return;

    const newRecipe = {
      id: uid(),
      name,
      category,
      time,
      description,
      image: image || PLACEHOLDER_IMAGE_SET[Math.floor(Math.random() * PLACEHOLDER_IMAGE_SET.length)],
      ingredients,
      steps,
    };

    recipes = [newRecipe, ...recipes];
    setRecipesState(recipes);

    // Optionally clear modal-like states.
    renderAll();

    el.addForm.reset();
    // Bring user back to top section.
    document.getElementById('home').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  el.fillExampleBtn.addEventListener('click', () => {
    el.addForm.elements['name'].value = 'Honey Garlic Chicken Bowl';
    el.addForm.elements['category'].value = 'Dinner';
    el.addForm.elements['time'].value = '35';
    el.addForm.elements['description'].value = 'Sweet, savory, and weeknight-friendly with a glossy glaze.';
    el.addForm.elements['image'].value = '';
    el.addForm.elements['ingredients'].value = [
      '- chicken thighs',
      '- honey',
      '- soy sauce',
      '- garlic',
      '- olive oil',
      '- rice',
      '- broccoli'
    ].join('\n');
    el.addForm.elements['steps'].value = [
      '1) Sear chicken until golden.',
      '2) Simmer glaze: honey + soy + garlic.',
      '3) Toss in broccoli for a quick steam.',
      '4) Serve over rice and drizzle extra sauce.'
    ].join('\n');
  });
}

function initModal() {
  el.modalClose.addEventListener('click', closeModal);
  el.modalOverlay.addEventListener('click', (e) => {
    if (e.target === el.modalOverlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !el.modalOverlay.hidden) closeModal();
  });

  el.modalLikeBtn.addEventListener('click', () => {
    const id = el.modalOverlay.dataset.recipeId;
    if (!id) return;
    toggleLike(id);
    modalSyncButtons();
    renderAll();
  });

  el.modalSaveBtn.addEventListener('click', () => {
    const id = el.modalOverlay.dataset.recipeId;
    if (!id) return;
    toggleSaved(id);
    modalSyncButtons();
    renderAll();
  });
}

function initThemeToggle() {
  const btn = document.getElementById('themeToggle');
  // Lightweight: toggle body class.
  btn.addEventListener('click', () => {
    document.body.classList.toggle('theme-dark');
    const isDark = document.body.classList.contains('theme-dark');
    localStorage.setItem('rsn_theme_v1', isDark ? 'dark' : 'light');
  });

  const savedTheme = localStorage.getItem('rsn_theme_v1');
  if (savedTheme === 'dark') document.body.classList.add('theme-dark');
}

function injectDarkThemeStyles() {
  const style = document.createElement('style');
  style.textContent = `
    body.theme-dark{
      --bg:#070a12;
      --surface:#0c1220;
      --text:#e5e7eb;
      --muted:#a1a1aa;
      --border: rgba(229,231,235,.10);
      background:
        radial-gradient(900px 450px at 20% -10%, rgba(249,115,22,.22), transparent 55%),
        radial-gradient(900px 450px at 90% 0%, rgba(251,113,133,.18), transparent 50%),
        linear-gradient(180deg, #070a12 0%, #0a0f1e 70%);
    }
    body.theme-dark .topbar{ background: rgba(12,18,32,.7); }
    body.theme-dark .card, body.theme-dark .form, body.theme-dark .empty, body.theme-dark .listBlock, body.theme-dark .modal{
      background: rgba(12,18,32,.78);
      border-color: rgba(229,231,235,.12);
    }
    body.theme-dark .search__input{ background: rgba(12,18,32,.6); }
    body.theme-dark .field__input, body.theme-dark .field__textarea{ background: rgba(12,18,32,.6); }
    body.theme-dark .btn--ghost{ background: rgba(255,255,255,.06); border-color: rgba(229,231,235,.14); color: var(--text); }
  `;
  document.head.appendChild(style);
}

function initReset() {
  el.clearAllBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEYS.recipes);
    localStorage.removeItem(STORAGE_KEYS.likes);
    localStorage.removeItem(STORAGE_KEYS.saved);
    localStorage.removeItem('rsn_theme_v1');
    location.reload();
  });
}

function init() {
  injectDarkThemeStyles();
  ensureSeedData();
  recipes = getRecipesState() || [];
  likes = getLikesState();
  saved = getSavedState();

  initCategories();
  initSearch();
  initAddRecipe();
  initModal();
  initThemeToggle();
  initReset();

  updateHeroStats();
  renderAll();

  // If URL hash exists, scroll.
  const hash = window.location.hash.replace('#', '');
  if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

init();

