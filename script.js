const categories = [
  { id: 'weapons', label: 'Зброя', icon: '🔫' },
  { id: 'ammo', label: 'Патрони', icon: '🧰' },
  { id: 'armor', label: 'Броня', icon: '🛡️' },
  { id: 'gear', label: 'Спорядження', icon: '📦' },
  { id: 'uniform', label: 'Форма', icon: '👕' },
];

const items = [
  { id: 'carabine-rifle-mk-ii', name: 'Carabine Rifle Mk II', units: 250, category: 'weapons', icon: 'carabine-rifle-mk-ii.svg' },
  { id: 'heavy-sniper', name: 'Heavy Sniper', units: 500, category: 'weapons', icon: 'heavy-sniper.svg' },
  { id: 'smg', name: 'SMG', units: 100, category: 'weapons', icon: 'smg.svg' },
  { id: 'combat-pistol', name: 'Combat Pistol', units: 50, category: 'weapons', icon: 'combat-pistol.svg' },
  { id: 'heavy-pistol', name: 'Heavy Pistol', units: 75, category: 'weapons', icon: 'heavy-pistol.svg' },
  { id: 'police-baton', name: 'Поліцейський кийок', units: 50, category: 'weapons', icon: 'police-baton.svg' },
  { id: 'stun-gun', name: 'Stun Gun', units: 150, category: 'weapons', icon: 'stun-gun.svg' },
  { id: 'bullpup-shotgun', name: 'Bullpup Shotgun', units: 150, category: 'weapons', icon: 'bullpup-shotgun.svg' },
  { id: 'ammo-9mm', name: 'Патрони 9mm 32шт.', units: 50, category: 'ammo', icon: 'ammo-9mm.svg' },
  { id: 'ammo-762mm', name: 'Патрони 7.62mm 64шт.', units: 75, category: 'ammo', icon: 'ammo-762mm.svg' },
  { id: 'ammo-556mm', name: 'Патрони 5.56mm 32шт.', units: 100, category: 'ammo', icon: 'ammo-556mm.svg' },
  { id: 'body-armor', name: 'Бронижелет', units: 100, category: 'armor', icon: 'body-armor.svg' },
  { id: 'ration', name: 'Сухпайок', units: 50, category: 'gear', icon: 'ration.svg' },
  { id: 'med-kit', name: 'Мала аптечка', units: 25, category: 'gear', icon: 'med-kit.svg' },
  { id: 'handcuffs', name: 'Кайданки', units: 100, category: 'gear', icon: 'handcuffs.svg' },
  { id: 'wiretap', name: 'Прослушка', units: 50, category: 'gear', icon: 'wiretap.svg' },
  { id: 'uniform', name: 'Форма', units: 300, category: 'uniform', icon: 'uniform.svg' },
];

const HISTORY_KEY = 'fib_reports_history_v1';
const state = {
  activeCategory: categories[0].id,
  quantities: Object.fromEntries(items.map((i) => [i.id, 0])),
  history: [],
  pendingReport: null,
};

const el = (selector) => document.querySelector(selector);
const formatDate = (iso) => new Date(iso).toLocaleString('uk-UA');

function renderCategories() {
  const container = el('#categoryTabs');
  container.innerHTML = '';
  categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.textContent = `${cat.icon} ${cat.label}`;
    btn.dataset.category = cat.id;
    btn.classList.toggle('active', state.activeCategory === cat.id);
    btn.addEventListener('click', () => {
      state.activeCategory = cat.id;
      renderCategories();
      renderItems();
    });
    container.appendChild(btn);
  });
}

function renderItems() {
  const wrap = el('#itemsContainer');
  wrap.innerHTML = '';
  const filtered = items.filter((i) => i.category === state.activeCategory);
  filtered.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'item-card';

    const img = document.createElement('img');
    img.src = `assets/icons/${item.icon}`;
    img.alt = item.name;

    const body = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = item.name;
    const hint = document.createElement('p');
    hint.innerHTML = `<span class="badge">Ліміт: ${item.units} од.</span>`;

    const qtyBox = document.createElement('div');
    qtyBox.className = 'quantity';
    const input = document.createElement('input');
    input.type = 'number';
    input.min = 0;
    input.max = item.units;
    input.step = 1;
    input.value = state.quantities[item.id] ?? 0;
    input.addEventListener('input', () => {
      const val = Number(input.value) || 0;
      state.quantities[item.id] = Math.max(0, Math.min(val, item.units));
      input.value = state.quantities[item.id];
      updateSummary();
    });
    qtyBox.append(input);

    body.append(title, hint, qtyBox);
    card.append(img, body);
    wrap.appendChild(card);
  });
}

function selectedItems() {
  return items
    .map((item) => ({ ...item, quantity: Number(state.quantities[item.id]) || 0 }))
    .filter((i) => i.quantity > 0);
}

function updateSummary() {
  const list = el('#selectedItems');
  list.innerHTML = '';
  const chosen = selectedItems();
  const totalItems = chosen.reduce((sum, i) => sum + i.quantity, 0);
  const totalUnits = totalItems; // одиниці дорівнюють загальній кількості введених од.

  el('#totalItems').textContent = totalItems;
  el('#materialTotal').textContent = totalUnits;
  el('#totalUnits').textContent = `${totalUnits} од.`;

  if (!chosen.length) {
    list.innerHTML = '<p class="muted">Немає обраних предметів</p>';
    return;
  }

  chosen.forEach((i) => {
    const row = document.createElement('li');
    row.innerHTML = `<strong>${i.name}</strong> — ${i.quantity} од.`;
    list.appendChild(row);
  });
}

function buildReport() {
  const nickname = el('#nickname').value.trim();
  const staticId = el('#static').value.trim();
  const webhook = el('#webhook').value.trim();
  const itemsList = selectedItems();
  const total = itemsList.reduce((sum, i) => sum + i.quantity, 0);

  return {
    nickname,
    staticId,
    webhook,
    items: itemsList,
    total,
    createdAt: new Date().toISOString(),
  };
}

function ensureValid(report) {
  if (!report.nickname || !report.staticId) {
    alert('Вкажіть нік та Static.');
    return false;
  }
  if (!report.items.length) {
    alert('Додайте хоча б один предмет.');
    return false;
  }
  return true;
}

function openPreviewModal() {
  const report = buildReport();
  if (!ensureValid(report)) return;
  state.pendingReport = report;
  const content = el('#previewContent');
  content.innerHTML = `
    <p><strong>Гравець:</strong> ${report.nickname}</p>
    <p><strong>Static:</strong> ${report.staticId}</p>
    <table class="table">
      <thead><tr><th>Предмет</th><th>Кількість (од.)</th></tr></thead>
      <tbody>
        ${report.items.map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td></tr>`).join('')}
      </tbody>
    </table>
    <p><strong>Загалом:</strong> ${report.total} од.</p>
    <p class="muted">Після підтвердження звіт відправиться у Discord (якщо вказано webhook) та збережеься в історії.</p>
  `;
  toggleModal('previewModal', true);
}

async function sendToDiscord(report) {
  if (!report.webhook) return { ok: false, skipped: true };

  const description = report.items.map((i) => `• ${i.name}: ${i.quantity} од.`).join('\n');
  const payload = {
    username: 'FIB Склад',
    embeds: [
      {
        title: 'Звіт про видачу зі складу',
        color: 3066993,
        fields: [
          { name: 'Гравець', value: report.nickname, inline: true },
          { name: 'Static', value: report.staticId, inline: true },
          { name: 'Предмети', value: description || '—' },
        ],
        footer: { text: `Загалом: ${report.total} од.` },
        timestamp: report.createdAt,
      },
    ],
  };

  try {
    const res = await fetch(report.webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return { ok: res.ok, skipped: false };
  } catch (e) {
    console.error('Discord error', e);
    return { ok: false, skipped: false };
  }
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    state.history = raw ? JSON.parse(raw) : [];
  } catch (e) {
    state.history = [];
  }
}

function persistHistory() {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history));
}

function addToHistory(report) {
  const entry = { ...report, id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) };
  state.history.unshift(entry);
  state.history = state.history.slice(0, 50);
  persistHistory();
  renderHistory();
}

function renderHistory() {
  const list = el('#historyList');
  list.innerHTML = '';
  const filters = currentFilters();
  const data = applyFilters(filters);

  if (!data.length) {
    list.innerHTML = '<p class="muted">Немає записів за поточним фільтром.</p>';
  }

  data.forEach((entry) => {
    const tpl = document.getElementById('historyCardTemplate').content.cloneNode(true);
    tpl.querySelector('.history-title').textContent = `${entry.nickname} — ${entry.staticId}`;
    tpl.querySelector('.history-date').textContent = formatDate(entry.createdAt);
    tpl.querySelector('.history-total').textContent = `${entry.total} од.`;
    tpl.querySelector('.view').addEventListener('click', () => showDetails(entry));
    tpl.querySelector('.delete').addEventListener('click', () => deleteEntry(entry.id));
    list.appendChild(tpl);
  });

  renderStats(data);
}

function currentFilters() {
  return {
    search: el('#historySearch').value.trim().toLowerCase(),
    from: el('#historyFrom').value ? new Date(el('#historyFrom').value) : null,
    to: el('#historyTo').value ? new Date(el('#historyTo').value) : null,
  };
}

function applyFilters(filters) {
  return state.history.filter((entry) => {
    const term = `${entry.nickname} ${entry.staticId}`.toLowerCase();
    if (filters.search && !term.includes(filters.search)) return false;

    const date = new Date(entry.createdAt);
    if (filters.from && date < filters.from) return false;
    if (filters.to) {
      const end = new Date(filters.to);
      end.setHours(23, 59, 59, 999);
      if (date > end) return false;
    }
    return true;
  });
}

function renderStats(data) {
  const stats = el('#historyStats');
  const total = data.reduce((sum, e) => sum + (e.total || 0), 0);
  const byPlayer = data.reduce((acc, e) => {
    acc[e.nickname] = (acc[e.nickname] || 0) + (e.total || 0);
    return acc;
  }, {});
  const top = Object.entries(byPlayer)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, val]) => `${name}: ${val} од.`)
    .join(' · ');

  stats.innerHTML = '';
  const totalPill = document.createElement('div');
  totalPill.className = 'pill';
  totalPill.textContent = `Матеріалів за вибраний період: ${total} од.`;
  stats.appendChild(totalPill);

  const topPill = document.createElement('div');
  topPill.className = 'pill';
  topPill.textContent = top ? `Найактивніші гравці: ${top}` : 'Найактивніші гравці: —';
  stats.appendChild(topPill);
}

function showDetails(entry) {
  const content = el('#detailsContent');
  content.innerHTML = `
    <p><strong>Гравець:</strong> ${entry.nickname}</p>
    <p><strong>Static:</strong> ${entry.staticId}</p>
    <p><strong>Дата:</strong> ${formatDate(entry.createdAt)}</p>
    <table class="table">
      <thead><tr><th>Предмет</th><th>Кількість</th></tr></thead>
      <tbody>${entry.items.map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td></tr>`).join('')}</tbody>
    </table>
    <p><strong>Разом:</strong> ${entry.total} од.</p>
  `;
  toggleModal('detailsModal', true);
}

function deleteEntry(id) {
  if (!confirm('Видалити запис?')) return;
  state.history = state.history.filter((e) => e.id !== id);
  persistHistory();
  renderHistory();
}

function toggleModal(id, open) {
  const modal = document.getElementById(id);
  if (open) modal.removeAttribute('hidden');
  else modal.setAttribute('hidden', '');
}

function resetForm() {
  el('#playerForm').reset?.();
  Object.keys(state.quantities).forEach((k) => (state.quantities[k] = 0));
  document.querySelectorAll('.quantity input').forEach((input) => (input.value = 0));
  updateSummary();
}

function exportCsv() {
  const data = applyFilters(currentFilters());
  if (!data.length) return alert('Немає даних для експорту.');
  const rows = [
    ['Дата', 'Гравець', 'Static', 'Предмет', 'Кількість (од.)'],
  ];
  data.forEach((entry) => {
    entry.items.forEach((item) => {
      rows.push([formatDate(entry.createdAt), entry.nickname, entry.staticId, item.name, item.quantity]);
    });
  });
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'fib-report-history.csv';
  link.click();
  URL.revokeObjectURL(url);
}

function exportPdf() {
  const data = applyFilters(currentFilters());
  if (!data.length) return alert('Немає даних для експорту.');
  const htmlRows = data
    .map(
      (entry) => `
      <tr>
        <td>${formatDate(entry.createdAt)}</td>
        <td>${entry.nickname}</td>
        <td>${entry.staticId}</td>
        <td>${entry.items.map((i) => `${i.name} (${i.quantity})`).join('<br>')}</td>
        <td>${entry.total}</td>
      </tr>`
    )
    .join('');

  const popup = window.open('', 'print');
  popup.document.write(`
    <html><head><title>FIB Reports</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 12px; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #333; padding: 6px; font-size: 12px; }
      th { background: #eee; }
    </style>
    </head><body>
    <h3>Історія звітів</h3>
    <table><thead><tr><th>Дата</th><th>Гравець</th><th>Static</th><th>Предмети</th><th>Всього</th></tr></thead>
      <tbody>${htmlRows}</tbody>
    </table>
    </body></html>`);
  popup.document.close();
  popup.focus();
  popup.print();
}

function bindEvents() {
  el('#submitReport').addEventListener('click', openPreviewModal);
  el('#openPreview').addEventListener('click', openPreviewModal);
  el('#confirmSend').addEventListener('click', async () => {
    const report = state.pendingReport || buildReport();
    if (!ensureValid(report)) return;

    const result = await sendToDiscord(report);
    addToHistory(report);
    alert(result.skipped ? 'Звіт збережено локально (webhook не вказано).' : result.ok ? 'Звіт надіслано в Discord!' : 'Не вдалося надіслати у Discord, але звіт збережено.');
    toggleModal('previewModal', false);
    resetForm();
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.close;
      toggleModal(id, false);
    });
  });

  el('#historyToggle').addEventListener('click', () => {
    const panel = el('#historyPanel');
    const hidden = panel.hasAttribute('hidden');
    panel.toggleAttribute('hidden', !hidden);
    if (hidden) renderHistory();
  });

  ['historySearch', 'historyFrom', 'historyTo'].forEach((id) => {
    el(`#${id}`).addEventListener('input', renderHistory);
  });

  el('#resetForm').addEventListener('click', resetForm);
  el('#exportCsv').addEventListener('click', exportCsv);
  el('#exportPdf').addEventListener('click', exportPdf);
}

function init() {
  loadHistory();
  renderCategories();
  renderItems();
  bindEvents();
  updateSummary();
}

window.addEventListener('DOMContentLoaded', init);
