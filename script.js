const btnNote = document.getElementById('btn-note');
const menu = document.getElementById('menu');
const poisk = document.getElementById('poisk');
const btnPoisk = document.getElementById('poisk__znach-btn');
const zadacha = document.getElementById('zadacha');
const overlay = document.getElementById('overlay');
const btnNoteClose = document.getElementById('okno__close');
const oknoForm = document.getElementById('okno-form');
const oknoInput = document.getElementById('okno__input');
const oknoSelect = document.getElementById('okno__select');
const oknoSaveBtn = document.getElementById('okno-save');

let activeTag = 1;
let editingId = null;

const tags = [
  { id: 1, title: 'Все' },
  { id: 2, title: 'Идеи' },
  { id: 3, title: 'Личное' },
  { id: 4, title: 'Работа' },
  { id: 5, title: 'Список покупок' }
];

// === Загрузка заметок с сервера ===
async function loadNotes() {
  const res = await fetch('http://127.0.0.1:3000/notes');
  return await res.json();
}

// === Основной рендеринг ===
async function render() {
  const notes = await loadNotes();
  const search = poisk.value.trim().toLowerCase();
  const filtered = notes.filter(note =>
    note.title.toLowerCase().startsWith(search) &&
    (activeTag === 1 || note.tag === activeTag)
  );

  zadacha.innerHTML = '';

  if (filtered.length === 0) {
    zadacha.innerHTML = '<p>Ничего не найдено</p>';
    return;
  }

  filtered.forEach(note => {
    zadacha.appendChild(createNote(note));
  });
}

// === Создание DOM-элементов ===
const createNote = (note) => {
  const div = document.createElement('div');
  div.className = 'zadacha1__vnut';
  
  const tagTitle = tags.find(t => t.id === note.tag)?.title || '—';
  
  const titleEl = document.createElement('span');
  titleEl.className = 'zad1';
  titleEl.textContent = note.title;

  const tagEl = document.createElement('span');
  tagEl.className = 'zad2';
  tagEl.textContent = tagTitle;

  const dateEl = document.createElement('span');
  dateEl.className = 'zad3';
  dateEl.textContent = note.updateAt;

  div.append(titleEl, tagEl, dateEl);

  div.addEventListener('click', () => {
    openModal(note);
  });
  return div;
};

// === Модальное окно  ===
function openModal(note = null) {
  editingId = note?.id || null;
  
  oknoSelect.innerHTML = '';
  tags
    .filter(t => t.id !== 1)
    .forEach(tag => {
      const option = document.createElement('option');
      option.value = tag.id;
      option.textContent = tag.title;
      oknoSelect.appendChild(option);
    });

  oknoInput.value = note?.title || '';
  if (note) oknoSelect.value = note.tag;

  const delBtn = document.getElementById('delete-btn');
  if (delBtn) delBtn.remove();

  if (note) {
    const btn = document.createElement('button');
    btn.id = 'delete-btn';
    btn.className = 'okno__btn-delete';
    btn.style.background = 'red';
    btn.textContent = 'Удалить';
    btn.onclick = async () => {
      const res = await fetch('http://127.0.0.1:3000/notes', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: note.id })
      });
      if (res.ok) {
        render();
        closeModal();
      }
    };
    oknoForm.appendChild(btn);
  }

  overlay.classList.add('overlay_open');
}

function closeModal() {
  overlay.classList.remove('overlay_open');
  editingId = null;
  const delBtn = document.getElementById('delete-btn');
  if (delBtn) delBtn.remove();
}

// === Сохранение  ===
async function onSave(e) {
  e.preventDefault();
  const title = oknoInput.value.trim();
  if (!title) return alert('Заголовок не может быть пустым!');

  const data = { title, tag: +oknoSelect.value };

  if (editingId) {
    data.id = editingId;
    await fetch('http://127.0.0.1:3000/notes', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  } else {
    await fetch('http://127.0.0.1:3000/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  }

  render();
  closeModal();
}

// === Инициализация  ===
function init() {
  menu.append(...tags.map(createTag));

  btnPoisk.addEventListener('click', render);
  poisk.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      render();
    }
  });

  btnNote.addEventListener('click', () => openModal());
  btnNoteClose.addEventListener('click', closeModal);
  oknoSaveBtn.addEventListener('click', onSave);

  render();
}

// === Вспомогательная функция  ===
const createTag = (tag) => {
  const li = document.createElement('li');
  li.className = 'teg';
  li.textContent = tag.title;
  li.addEventListener('click', () => {
    activeTag = tag.id;
    render();
  });
  return li;
};

// Запуск

init();
