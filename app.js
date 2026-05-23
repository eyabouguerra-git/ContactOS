/**
 * Smart Contact Manager
 * Compétences : DOM, JavaScript dynamique, AJAX (Fetch API), localStorage / sessionStorage
 */

// ==================== ÉTAT GLOBAL ====================
let contacts = [];
let editingId = null;
let currentView = 'all';

// ==================== INITIALISATION ====================
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  renderContacts();
  updateStats();
});

// ==================== STORAGE (localStorage) ====================

/** Sauvegarde les contacts dans le localStorage */
function saveToStorage() {
  localStorage.setItem('contactos_contacts', JSON.stringify(contacts));
  // On stocke aussi la dernière mise à jour dans sessionStorage
  sessionStorage.setItem('contactos_lastUpdate', new Date().toISOString());
  document.getElementById('storageStatus').textContent = 'Sauvegardé ✓';
  setTimeout(() => {
    document.getElementById('storageStatus').textContent = 'localStorage actif';
  }, 2000);
}

/** Charge les contacts depuis le localStorage */
function loadFromStorage() {
  const stored = localStorage.getItem('contactos_contacts');
  if (stored) {
    contacts = JSON.parse(stored);
  } else {
    // Contacts par défaut
    contacts = [
      { id: uid(), first: 'Ahmed', last: 'Ben Ali', email: 'ahmed@email.com', phone: '+216 22 333 444', category: 'Professionnel', note: 'Responsable projet', favorite: true, createdAt: Date.now() },
      { id: uid(), first: 'Sana', last: 'Khemiri', email: 'sana.k@email.com', phone: '+216 50 111 222', category: 'Personnel', note: 'Amie du lycée', favorite: false, createdAt: Date.now() },
      { id: uid(), first: 'Mohamed', last: 'Trabelsi', email: 'm.trabelsi@work.tn', phone: '+216 98 765 432', category: 'Famille', note: '', favorite: true, createdAt: Date.now() },
    ];
    saveToStorage();
  }
}

// ==================== RENDU DOM ====================

/** Génère et affiche les cards de contacts dans le DOM */
function renderContacts(list = null) {
  const grid = document.getElementById('contactGrid');
  const emptyState = document.getElementById('emptyState');

  // Filtrage selon la vue active
  let toShow = list !== null ? list : getFilteredContacts();

  grid.innerHTML = '';

  if (toShow.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';

  toShow.forEach((c, i) => {
    const card = document.createElement('div');
    card.className = 'contact-card';
    card.style.animationDelay = `${i * 0.04}s`;
    card.innerHTML = buildCardHTML(c);
    grid.appendChild(card);
  });
}

/** Construit le HTML d'une card contact */
function buildCardHTML(c) {
  const initials = (c.first[0] + c.last[0]).toUpperCase();
  const avClass = `av-${Math.abs(hashStr(c.id)) % 5}`;
  const catClass = `cat-${c.category.toLowerCase()}`;
  const favClass = c.favorite ? 'active' : '';

  const avatarContent = c.photo
    ? `<img src="${c.photo}" alt="${c.first}" onerror="this.style.display='none';this.parentNode.innerHTML='${initials}'">`
    : initials;

  return `
    <div class="card-header">
      <div class="avatar ${avClass}">${avatarContent}</div>
      <div>
        <div class="card-name">${escHtml(c.first)} ${escHtml(c.last)}</div>
        <span class="card-category ${catClass}">${c.category}</span>
      </div>
    </div>
    <div class="card-info">
      <div class="card-info-row">
        <span class="info-icon">✉</span>
        <span>${escHtml(c.email)}</span>
      </div>
      ${c.phone ? `<div class="card-info-row">
        <span class="info-icon">✆</span>
        <span>${escHtml(c.phone)}</span>
      </div>` : ''}
    </div>
    ${c.note ? `<div class="card-note">${escHtml(c.note)}</div>` : ''}
    <div class="card-actions">
      <button class="btn-fav ${favClass}" onclick="toggleFavorite('${c.id}')" title="Favori">★</button>
      <button class="btn-edit" onclick="openModal('${c.id}')">✎ Modifier</button>
      <button class="btn-delete" onclick="deleteContact('${c.id}')" title="Supprimer">✕</button>
    </div>
  `;
}

// ==================== FILTRES ET RECHERCHE ====================

function getFilteredContacts() {
  if (currentView === 'favorites') return contacts.filter(c => c.favorite);
  if (currentView === 'recent') {
    const sorted = [...contacts].sort((a, b) => b.createdAt - a.createdAt);
    return sorted.slice(0, 6);
  }
  return contacts;
}

/** Filtre les contacts selon la barre de recherche (manipulation DOM en temps réel) */
function searchContacts() {
  const query = document.getElementById('searchInput').value.toLowerCase().trim();
  if (!query) {
    renderContacts();
    return;
  }
  const filtered = getFilteredContacts().filter(c =>
    `${c.first} ${c.last} ${c.email} ${c.phone} ${c.category} ${c.note}`.toLowerCase().includes(query)
  );
  renderContacts(filtered);
}

/** Change la vue (Tous / Favoris / Récents) */
function filterView(view, btn) {
  currentView = view;

  // Mise à jour des boutons nav (DOM)
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  // Mise à jour du titre
  const titles = {
    all: ['Tous les contacts', 'Gérez vos contacts intelligemment'],
    favorites: ['Contacts favoris', 'Vos contacts importants'],
    recent: ['Ajouts récents', 'Les 6 derniers contacts ajoutés'],
  };
  document.getElementById('viewTitle').textContent = titles[view][0];
  document.getElementById('viewSubtitle').textContent = titles[view][1];

  // Reset recherche
  document.getElementById('searchInput').value = '';
  renderContacts();
}

// ==================== CRUD CONTACTS ====================

/** Ouvre le modal (ajout ou édition) */
function openModal(id = null) {
  editingId = id;
  const modal = document.getElementById('modalOverlay');
  const title = document.getElementById('modalTitle');

  if (id) {
    // MODE ÉDITION — on pré-remplit le formulaire (manipulation DOM)
    const c = contacts.find(x => x.id === id);
    if (!c) return;
    title.textContent = 'Modifier le contact';
    document.getElementById('inputFirst').value = c.first;
    document.getElementById('inputLast').value = c.last;
    document.getElementById('inputEmail').value = c.email;
    document.getElementById('inputPhone').value = c.phone || '';
    document.getElementById('inputCategory').value = c.category;
    document.getElementById('inputNote').value = c.note || '';
  } else {
    // MODE AJOUT — formulaire vide
    title.textContent = 'Nouveau contact';
    clearForm();
  }

  modal.classList.add('open');
  document.getElementById('inputFirst').focus();
}

/** Ferme le modal */
function closeModal(e) {
  if (e && e.target !== document.getElementById('modalOverlay')) return;
  document.getElementById('modalOverlay').classList.remove('open');
  editingId = null;
  clearForm();
}

/** Vide le formulaire */
function clearForm() {
  ['inputFirst','inputLast','inputEmail','inputPhone','inputNote'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('inputCategory').value = 'Professionnel';
}

/** Valide et enregistre le contact (ajout ou mise à jour) */
function saveContact() {
  const first = document.getElementById('inputFirst').value.trim();
  const last  = document.getElementById('inputLast').value.trim();
  const email = document.getElementById('inputEmail').value.trim();
  const phone = document.getElementById('inputPhone').value.trim();
  const category = document.getElementById('inputCategory').value;
  const note  = document.getElementById('inputNote').value.trim();

  // Validation
  if (!first || !last) { showToast('Le prénom et le nom sont requis.', 'error'); return; }
  if (!email || !email.includes('@')) { showToast('Email invalide.', 'error'); return; }

  if (editingId) {
    // MISE À JOUR — modification d'objet dans le tableau
    const idx = contacts.findIndex(c => c.id === editingId);
    if (idx !== -1) {
      contacts[idx] = { ...contacts[idx], first, last, email, phone, category, note };
      showToast('Contact mis à jour !', 'success');
    }
  } else {
    // CRÉATION — ajout d'un nouvel objet
    const newContact = {
      id: uid(),
      first, last, email, phone, category, note,
      favorite: false,
      createdAt: Date.now(),
    };
    contacts.unshift(newContact);
    showToast('Contact ajouté !', 'success');
  }

  saveToStorage();
  renderContacts();
  updateStats();

  document.getElementById('modalOverlay').classList.remove('open');
  editingId = null;
}

/** Supprime un contact */
function deleteContact(id) {
  contacts = contacts.filter(c => c.id !== id);
  saveToStorage();
  renderContacts();
  updateStats();
  showToast('Contact supprimé.', 'info');
}

/** Bascule le statut favori d'un contact */
function toggleFavorite(id) {
  const c = contacts.find(x => x.id === id);
  if (c) {
    c.favorite = !c.favorite;
    saveToStorage();
    renderContacts();
    updateStats();
  }
}

// ==================== AJAX (Fetch API) ====================

/**
 * Importe des contacts aléatoires via l'API randomuser.me
 * Démontre : requête AJAX asynchrone, traitement JSON, mise à jour du DOM
 */
async function importRandomContacts() {
  const btn = document.querySelector('.btn-import');
  btn.classList.add('loading');
  btn.textContent = '⟳ Importation...';

  try {
    // Requête AJAX vers une API publique
    const response = await fetch('https://randomuser.me/api/?results=3&nat=fr,gb,de&inc=name,email,phone,picture');

    if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

    const data = await response.json();
    const newContacts = data.results.map(u => ({
      id: uid(),
      first: u.name.first,
      last: u.name.last.toUpperCase(),
      email: u.email,
      phone: u.phone,
      category: 'Autre',
      note: 'Importé via AJAX',
      favorite: false,
      photo: u.picture.thumbnail,
      createdAt: Date.now(),
    }));

    contacts.unshift(...newContacts);
    saveToStorage();
    renderContacts();
    updateStats();
    showToast(`${newContacts.length} contacts importés via AJAX !`, 'success');

  } catch (err) {
    console.error('Erreur AJAX :', err);
    showToast('Erreur réseau. Vérifiez votre connexion.', 'error');
  } finally {
    btn.classList.remove('loading');
    btn.innerHTML = '<span>⟳</span> Importer via AJAX';
  }
}

// ==================== STATS (DOM) ====================

function updateStats() {
  document.getElementById('totalCount').textContent = contacts.length;
  document.getElementById('favCount').textContent = contacts.filter(c => c.favorite).length;
}

// ==================== TOAST ====================

let toastTimer = null;
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.className = 'toast'; }, 3000);
}

// ==================== UTILITAIRES ====================

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
function hashStr(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return h;
}
function escHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}