const FALLBACK_GAMES = [
  {
    id: 'scam-line',
    title: 'Scam Line',
    project: 'Jeux group',
    description: 'Jeu de groupe avec appels vocaux en direct (relais TURN Cloudflare) et mini-jeux rapides comme la Bombe et la Patate chaude.',
    url: 'https://scam-line.la-soiree-du-ts-app.workers.dev',
    image: 'assets/scam-line.jpg',
    badges: ['Multijoueur', 'Vocal', 'Mini-jeux'],
    status: 'disponible'
  },
  {
    id: 'la-soiree-du-ts',
    title: 'La Soirée du TS',
    project: 'Soiré du TS',
    description: '5 jeux de soirée (Une seule réponse, Deux réponses, Test de gentillesse, Thèmes anecdotes, Les Tier List) sur une banque unique de 320 questions mélangées.',
    url: 'https://la-soiree-du-ts.la-soiree-du-ts-app.workers.dev',
    image: 'assets/soire-ts.jpg',
    badges: ['Multijoueur', 'Soirée', '320 questions'],
    status: 'disponible'
  }
];

const FILTERS = ['Tous', 'Multijoueur', 'Vocal', 'Mini-jeux', 'Soirée'];

let games = [];
let activeFilter = 'Tous';
let searchQuery = '';
let toastTimer;

const gridEl = document.getElementById('games-grid');
const filterBarEl = document.getElementById('filter-bar');
const searchInputEl = document.getElementById('search-input');
const statTotalEl = document.getElementById('stat-total');
const statLiveEl = document.getElementById('stat-live');
const toastEl = document.getElementById('toast');

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3200);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function badgeClass(label) {
  const lower = label.toLowerCase();
  if (lower.includes('cours') || lower.includes('config')) return 'badge badge--amber';
  if (lower.includes('multi') || lower.includes('vocal')) return 'badge badge--teal';
  return 'badge';
}

function renderFilters() {
  filterBarEl.innerHTML = FILTERS.map(
    (name) => `
      <button
        type="button"
        role="tab"
        aria-selected="${activeFilter === name}"
        class="filter-pill ${activeFilter === name ? 'is-active' : ''}"
        data-filter="${escapeHtml(name)}"
      >
        ${escapeHtml(name)}
      </button>
    `
  ).join('');

  filterBarEl.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      renderFilters();
      renderGames();
    });
  });
}

function matchesFilter(game) {
  if (activeFilter !== 'Tous') {
    const badgesLower = (game.badges || []).map((b) => b.toLowerCase());
    const needle = activeFilter.toLowerCase();
    const statusMatch = needle === 'en cours' && game.status === 'en-cours';
    if (!statusMatch && !badgesLower.some((b) => b.includes(needle))) {
      return false;
    }
  }

  if (searchQuery.trim()) {
    const q = searchQuery.trim().toLowerCase();
    const haystack = [
      game.title,
      game.project,
      game.description,
      ...(game.badges || [])
    ].join(' ').toLowerCase();
    if (!haystack.includes(q)) return false;
  }

  return true;
}

function renderStats() {
  statTotalEl.textContent = String(games.length);
  statLiveEl.textContent = String(games.filter((g) => Boolean(g.url && g.url.trim())).length);
}

function renderGames() {
  const filtered = games.filter(matchesFilter);

  if (!filtered.length) {
    gridEl.innerHTML = `
      <div class="empty-state">
        Aucun jeu ne correspond à ta recherche. Essaie un autre filtre ou ajoute une entrée dans <code>games.json</code>.
      </div>
    `;
    return;
  }

  gridEl.innerHTML = filtered.map((game) => {
    const hasUrl = Boolean(game.url && game.url.trim());
    const statusLabel = hasUrl ? 'En ligne' : (game.status === 'en-cours' ? 'En cours' : 'Lien à ajouter');
    const statusClass = hasUrl ? 'card-status is-live' : 'card-status is-pending';
    const badgesHtml = (game.badges || [])
      .map((b) => `<span class="${badgeClass(b)}">${escapeHtml(b)}</span>`)
      .join('');

    const actionHtml = hasUrl
      ? `<a class="btn btn-primary" href="${escapeHtml(game.url)}" target="_blank" rel="noopener noreferrer">Jouer →</a>`
      : `<button class="btn btn-disabled" type="button" data-missing-url="${escapeHtml(game.title)}">Ajouter l'URL</button>`;

    return `
      <article class="game-card" id="card-${escapeHtml(game.id)}">
        <div class="card-media">
          <img src="${escapeHtml(game.image)}" alt="Aperçu du jeu ${escapeHtml(game.title)}" loading="lazy" />
          <span class="${statusClass}">${escapeHtml(statusLabel)}</span>
        </div>
        <div class="card-body">
          <div class="card-title-row">
            <h2 class="card-title">${escapeHtml(game.title)}</h2>
            ${game.project ? `<span class="card-project">${escapeHtml(game.project)}</span>` : ''}
          </div>
          <p class="card-desc">${escapeHtml(game.description)}</p>
          <div class="badge-list">${badgesHtml}</div>
          <div class="card-footer">${actionHtml}</div>
        </div>
      </article>
    `;
  }).join('');

  gridEl.querySelectorAll('[data-missing-url]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast(`Renseigne le champ "url" de ${btn.dataset.missingUrl} dans games.json.`);
    });
  });
}

async function loadGames() {
  try {
    const res = await fetch('games.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    games = await res.json();
  } catch {
    games = FALLBACK_GAMES;
  }
  renderStats();
  renderFilters();
  renderGames();
}

searchInputEl.addEventListener('input', (event) => {
  searchQuery = event.target.value;
  renderGames();
});

// Modal helper pour générer un bloc JSON
const modalEl = document.getElementById('add-modal');
const openModalBtn = document.getElementById('open-add-modal');
const closeModalBtn = document.getElementById('close-add-modal');
const doneModalBtn = document.getElementById('done-add-modal');
const copySnippetBtn = document.getElementById('copy-snippet');
const jsonPreviewEl = document.getElementById('json-preview');
const formEl = document.getElementById('add-game-form');

function slugify(str) {
  return (str || 'nouveau-jeu')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'nouveau-jeu';
}

function buildSnippet() {
  const title = document.getElementById('game-title').value.trim() || 'Nom du jeu';
  const url = document.getElementById('game-url').value.trim();
  const description = document.getElementById('game-desc').value.trim() || 'Courte description du jeu.';
  const badges = document.getElementById('game-badges').value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const status = document.getElementById('game-status').value;

  const entry = {
    id: slugify(title),
    title,
    project: title,
    description,
    url,
    image: `assets/${slugify(title)}.jpg`,
    badges: badges.length ? badges : ['Jeu web'],
    status
  };

  jsonPreviewEl.textContent = JSON.stringify(entry, null, 2);
}

openModalBtn.addEventListener('click', () => {
  buildSnippet();
  modalEl.hidden = false;
});

[closeModalBtn, doneModalBtn].forEach((btn) => {
  btn.addEventListener('click', () => {
    modalEl.hidden = true;
  });
});

modalEl.addEventListener('click', (event) => {
  if (event.target === modalEl) modalEl.hidden = true;
});

formEl.addEventListener('input', buildSnippet);
copySnippetBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(jsonPreviewEl.textContent);
    showToast('JSON copié ! Colle-le dans games.json.');
  } catch {
    showToast('Impossible de copier automatiquement — sélectionne le texte.');
  }
});

loadGames();
