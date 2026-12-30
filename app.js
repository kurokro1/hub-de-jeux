const FALLBACK_GAMES = [
  {
    id: 'scam-line',
    title: 'Scam Line',
    project: 'Jeux group',
    description: 'Jeu de groupe avec appels vocaux en direct et mini-jeux rapides comme la Bombe et la Patate chaude.',
    url: 'https://scam-line.la-soiree-du-ts-app.workers.dev',
    image: 'assets/scam-line.png',
    badges: ['Multijoueur', 'Vocal', 'Mini-jeux'],
    status: 'disponible',
    players: 'Groupe'
  },
  {
    id: 'la-soiree-du-ts',
    title: 'La Soirée du TS',
    project: 'Soiré du TS',
    description: '5 jeux de soirée réunis sur 320 questions mélangées : Une seule réponse, Deux réponses, Test de gentillesse, Anecdotes et Tier List.',
    url: 'https://la-soiree-du-ts.la-soiree-du-ts-app.workers.dev',
    image: 'assets/soire-ts.png',
    badges: ['Multijoueur', 'Soirée', '320 questions'],
    status: 'disponible',
    players: 'Multi'
  },
  {
    id: 'limite-limite',
    title: 'Limite Limite',
    project: 'Jeu externe',
    description: "Le classique jeu de cartes d'humour noir et d'associations décalées à jouer en ligne entre amis.",
    url: 'https://limitelimiteenligne.com/',
    image: 'assets/limite-limite.png',
    badges: ['Multijoueur', 'Cartes', 'Soirée'],
    status: 'disponible',
    players: 'Groupe'
  },
  {
    id: 'undercover',
    title: 'Undercover',
    project: 'Undercover',
    description: "Dans l'ombre des mots, démasquez l'infiltré. Jeu de déduction multijoueur avec Civils, Undercover et Mr. White.",
    url: 'https://undercover.la-soiree-du-ts-app.workers.dev',
    image: 'assets/undercover.png',
    badges: ['Multijoueur', 'Déduction', 'Soirée'],
    status: 'disponible',
    players: 'Groupe'
  },
  {
    id: 'loup-garou',
    title: 'Les Loups-Garous de Thiercelieux',
    project: 'Loup-Garou',
    description: '4 à 12 joueurs, 14 rôles : joue en ligne en temps réel avec salons privés, chat de débat et modes Solo vs IA ou Pass & Play.',
    url: 'https://loup-garou-thiercelieux.la-soiree-du-ts-app.workers.dev/',
    image: 'assets/loup-garou.png',
    badges: ['Multijoueur', 'Déduction', '14 rôles'],
    status: 'disponible',
    players: '4-12'
  },
  {
    id: 'gartic-phone',
    title: 'Gartic Phone',
    project: 'Jeu externe',
    description: 'Le célèbre jeu du téléphone sans fil en ligne : écris une phrase, dessine-la et admire le résultat complètement détourné.',
    url: 'https://garticphone.com/fr',
    image: 'assets/gartic-phone.png',
    badges: ['Multijoueur', 'Dessin', 'Soirée'],
    status: 'disponible',
    players: '4+'
  },
  {
    id: 'make-it-meme',
    title: 'Make It Meme',
    project: 'Jeu externe',
    description: 'Crée tes meilleurs memes sous chrono, vote pour les plus drôles entre amis et remporte la partie.',
    url: 'https://makeitmeme.com/fr/',
    image: 'assets/make-it-meme.png',
    badges: ['Multijoueur', 'Humour', 'Soirée'],
    status: 'disponible',
    players: '3+'
  },
  {
    id: 'code-name',
    title: 'Code Name — Édition TS',
    project: 'Code Name',
    description: "Affrontez-vous en deux équipes : donnez un indice et un chiffre pour faire deviner vos mots avant l'équipe adverse, sans tomber sur l'assassin.",
    url: 'https://mots-en-code.dashing-taxi.workers.dev/',
    image: 'assets/code-name.png',
    badges: ['Multijoueur', 'Équipes', 'Déduction'],
    status: 'disponible',
    players: '4+'
  },
  {
    id: 'longueur-donde',
    title: "Longueur d'Onde",
    project: "Longueur d'Onde",
    description: "Donne un indice entre deux extrêmes et aide ton équipe à placer l'aiguille sur la bonne cible pour marquer un maximum de points.",
    url: 'https://longueur-donde.la-soiree-du-ts-app.workers.dev/',
    image: 'assets/longueur-donde.png',
    badges: ['Multijoueur', 'Équipes', 'Soirée'],
    status: 'disponible',
    players: '2+'
  }
];

let games = [];
let activeFilter = 'Tous';
let searchQuery = '';
let toastTimer;

const gridEl = document.getElementById('games-grid');
const toolbarEl = document.getElementById('toolbar');
const filterBarEl = document.getElementById('filter-bar');
const searchInputEl = document.getElementById('search-input');
const liveCountEl = document.getElementById('live-count');
const toastEl = document.getElementById('toast');

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getFilters() {
  const unique = new Set(['Tous']);
  games.forEach((g) => (g.badges || []).forEach((b) => unique.add(b)));
  return Array.from(unique);
}

function updateLiveCount() {
  const count = games.filter((g) => Boolean(g.url && g.url.trim())).length;
  const label = count > 1 ? `${count} jeux en ligne` : `${count} jeu en ligne`;
  liveCountEl.querySelector('span:last-child').textContent = label;
}

function renderFilters() {
  const filters = getFilters();
  filterBarEl.innerHTML = filters
    .map(
      (name) => `
        <button
          type="button"
          role="tab"
          aria-selected="${activeFilter === name}"
          class="filter-pill ${activeFilter === name ? 'is-active' : ''}"
          data-filter="${escapeHtml(name)}"
        >${escapeHtml(name)}</button>
      `
    )
    .join('');

  filterBarEl.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      renderFilters();
      renderGames();
    });
  });
}

function matches(game) {
  if (activeFilter !== 'Tous' && !(game.badges || []).includes(activeFilter)) {
    return false;
  }
  if (searchQuery.trim()) {
    const q = searchQuery.trim().toLowerCase();
    const hay = [game.title, game.description, ...(game.badges || [])].join(' ').toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

function renderGames() {
  gridEl.classList.toggle('is-many', games.length >= 3);
  const filtered = games.filter(matches);

  if (!filtered.length) {
    gridEl.innerHTML = `<div class="empty-state">Aucun jeu ne correspond à cette recherche.</div>`;
    return;
  }

  gridEl.innerHTML = filtered
    .map((game) => {
      const tagsHtml = (game.badges || [])
        .map((b) => `<span class="tag">${escapeHtml(b)}</span>`)
        .join('');

      return `
        <article class="card" id="card-${escapeHtml(game.id)}">
          <div class="card-cover">
            <img src="${escapeHtml(game.image)}" alt="${escapeHtml(game.title)}" loading="lazy" />
          </div>
          <div class="card-body">
            <div class="card-head">
              <h2 class="card-title">${escapeHtml(game.title)}</h2>
              ${game.players ? `<span class="card-meta">${escapeHtml(game.players)}</span>` : ''}
            </div>
            <p class="card-desc">${escapeHtml(game.description)}</p>
            <div class="tags">${tagsHtml}</div>
            <div class="actions">
              <a class="btn-play" href="${escapeHtml(game.url)}" target="_blank" rel="noopener noreferrer">
                <span>Jouer</span>
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 12h14"></path>
                  <path d="m13 5 7 7-7 7"></path>
                </svg>
              </a>
              <button class="btn-share" type="button" data-copy-url="${escapeHtml(game.url)}" data-title="${escapeHtml(game.title)}" title="Copier le lien" aria-label="Copier le lien de ${escapeHtml(game.title)}">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                </svg>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  gridEl.querySelectorAll('[data-copy-url]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copyUrl);
        showToast(`Lien de ${btn.dataset.title} copié.`);
      } catch {
        showToast(btn.dataset.copyUrl);
      }
    });
  });
}

async function init() {
  try {
    const res = await fetch('games.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    games = await res.json();
  } catch {
    games = FALLBACK_GAMES;
  }

  updateLiveCount();

  if (games.length >= 3) {
    toolbarEl.hidden = false;
    renderFilters();
  }

  renderGames();
}

searchInputEl?.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderGames();
});

init();
