// Daftar istilah dan petunjuk untuk permainan Hangman IT.
const words = [
  {word:'MOUSE',hint:'Perangkat untuk menggerakkan kursor pada layar komputer.',difficulty:'EASY'},
  {word:'KEYBOARD',hint:'Perangkat yang digunakan untuk mengetik huruf dan angka.',difficulty:'EASY'},
  {word:'MONITOR',hint:'Perangkat yang menampilkan hasil visual komputer.',difficulty:'EASY'},
  {word:'PRINTER',hint:'Perangkat untuk mencetak dokumen ke atas kertas.',difficulty:'EASY'},
  {word:'INTERNET',hint:'Jaringan komputer global yang menghubungkan berbagai perangkat di dunia.',difficulty:'EASY'},
  {word:'PASSWORD',hint:'Kata rahasia yang digunakan untuk mengakses akun.',difficulty:'EASY'},
  {word:'BROWSER',hint:'Aplikasi yang digunakan untuk menjelajahi halaman web.',difficulty:'EASY'},
  {word:'WEBSITE',hint:'Kumpulan halaman web yang berada dalam satu domain.',difficulty:'EASY'},
  {word:'SERVER',hint:'Komputer yang menyediakan layanan kepada komputer klien.',difficulty:'EASY'},
  {word:'ROUTER',hint:'Perangkat yang menghubungkan dan mengarahkan data antarjaringan.',difficulty:'EASY'},
  {word:'DATABASE',hint:'Kumpulan data terorganisasi yang dapat disimpan dan dikelola.',difficulty:'MEDIUM'},
  {word:'FIREWALL',hint:'Sistem keamanan yang menyaring lalu lintas jaringan.',difficulty:'MEDIUM'},
  {word:'MALWARE',hint:'Perangkat lunak berbahaya yang dapat merugikan pengguna atau sistem.',difficulty:'MEDIUM'},
  {word:'SOFTWARE',hint:'Sekumpulan program dan instruksi yang dijalankan komputer.',difficulty:'MEDIUM'},
  {word:'HARDWARE',hint:'Komponen fisik komputer yang dapat disentuh.',difficulty:'MEDIUM'},
  {word:'ALGORITMA',hint:'Urutan langkah logis dan sistematis untuk menyelesaikan masalah.',difficulty:'MEDIUM'},
  {word:'FRONTEND',hint:'Bagian aplikasi yang berinteraksi langsung dengan pengguna.',difficulty:'MEDIUM'},
  {word:'BACKEND',hint:'Bagian aplikasi yang mengolah data dan logika di balik layar.',difficulty:'MEDIUM'},
  {word:'PHISHING',hint:'Teknik penipuan digital untuk memperoleh informasi pribadi korban.',difficulty:'MEDIUM'},
  {word:'PROTOKOL',hint:'Sekumpulan aturan dalam komunikasi dan pertukaran data.',difficulty:'MEDIUM'},
  {word:'DEBUGGING',hint:'Proses menemukan dan memperbaiki kesalahan dalam program.',difficulty:'HARD'},
  {word:'ENKRIPSI',hint:'Proses mengubah data menjadi bentuk yang sulit dibaca tanpa kunci.',difficulty:'HARD'},
  {word:'BANDWIDTH',hint:'Kapasitas maksimum transfer data dalam suatu jaringan.',difficulty:'HARD'},
  {word:'FRAMEWORK',hint:'Kerangka kerja yang mempermudah pengembangan aplikasi.',difficulty:'HARD'},
  {word:'REPOSITORY',hint:'Tempat menyimpan dan mengelola kode sumber suatu proyek.',difficulty:'HARD'},
  {word:'COMPILER',hint:'Program yang menerjemahkan kode sumber menjadi bentuk kode lain.',difficulty:'HARD'},
  {word:'VIRTUALISASI',hint:'Teknologi untuk menciptakan versi virtual dari sumber daya komputer.',difficulty:'HARD'},
  {word:'AUTENTIKASI',hint:'Proses untuk memverifikasi identitas pengguna.',difficulty:'HARD'},
  {word:'RANSOMWARE',hint:'Perangkat lunak berbahaya yang mengunci data dan meminta tebusan.',difficulty:'HARD'},
  {word:'BLOCKCHAIN',hint:'Teknologi pencatatan data dalam rangkaian blok yang saling terhubung.',difficulty:'HARD'}
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const MAX_MISTAKES = 6;
const HIGH_SCORE_KEY = 'cyberHangmanHigh';
// Poin dasar per tingkat kesulitan; bonus +10 per nyawa tersisa dan +10 per streak.
const BASE_POINTS = { EASY: 100, MEDIUM: 150, HARD: 200 };
const DIFFICULTY_LABEL = { EASY: 'MUDAH', MEDIUM: 'SEDANG', HARD: 'SULIT' };

const state = {
  order: [],
  index: 0,
  current: null,
  guessed: new Set(),
  mistakes: 0,
  score: 0,
  streak: 0,
  wins: 0,
  locked: false,
  modalMode: null // null | 'result' | 'summary'
};

const $ = id => document.getElementById(id);
const el = {
  word: $('word'), hint: $('hint'), difficulty: $('difficulty'), roundLabel: $('roundLabel'),
  keyboard: $('keyboard'), usedLabel: $('usedLabel'), lifeLabel: $('lifeLabel'), lifePips: $('lifePips'),
  robotFace: $('robotFace'), securityTitle: $('securityTitle'), securityText: $('securityText'),
  score: $('score'), streak: $('streak'), highScore: $('highScore'), announcer: $('announcer'),
  modal: $('modal'), modalIcon: $('modalIcon'), modalEyebrow: $('modalEyebrow'), modalTitle: $('modalTitle'),
  modalWord: $('modalWord'), modalLabel: $('modalLabel'), modalMessage: $('modalMessage'),
  modalNext: $('modalNext'), modalReset: $('modalReset'), nextBtn: $('nextBtn'), resetBtn: $('resetBtn')
};

// localStorage bisa melempar error (mode privat, file://), jadi dibungkus.
function readHighScore() {
  try { return Number(localStorage.getItem(HIGH_SCORE_KEY)) || 0; } catch { return 0; }
}
function saveHighScore(value) {
  try { localStorage.setItem(HIGH_SCORE_KEY, String(value)); } catch { /* abaikan */ }
}

// Fisher–Yates: setiap urutan punya peluang yang sama.
function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const pad = (n, len = 2) => String(n).padStart(len, '0');

function announce(message) {
  el.announcer.textContent = '';
  // Jeda kecil supaya pembaca layar membacakan pesan yang sama berulang kali.
  requestAnimationFrame(() => { el.announcer.textContent = message; });
}

function newSession() {
  state.order = shuffle(words);
  state.index = 0;
  state.score = 0;
  state.streak = 0;
  state.wins = 0;
  startRound();
}

function startRound() {
  state.current = state.order[state.index];
  state.guessed.clear();
  state.mistakes = 0;
  state.locked = false;
  el.hint.textContent = state.current.hint;
  el.difficulty.textContent = DIFFICULTY_LABEL[state.current.difficulty] || state.current.difficulty;
  el.roundLabel.textContent = `RONDE ${pad(state.index + 1)} / ${state.order.length}`;
  closeModal();
  makeKeyboard();
  render();
  announce(`Ronde ${state.index + 1}. Kata ${state.current.word.length} huruf.`);
}

function makeKeyboard() {
  el.keyboard.replaceChildren();
  for (const letter of ALPHABET) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'key';
    button.textContent = letter;
    button.dataset.letter = letter;
    button.setAttribute('aria-label', `Huruf ${letter}`);
    button.addEventListener('click', () => guess(letter));
    el.keyboard.appendChild(button);
  }
}

function render() {
  const { current, guessed, mistakes } = state;
  const letters = [...current.word];

  el.word.replaceChildren(...letters.map(ch => {
    const span = document.createElement('span');
    const shown = guessed.has(ch);
    span.className = shown ? 'letter revealed' : 'letter';
    span.textContent = shown ? ch : '';
    return span;
  }));
  el.word.setAttribute('aria-label', 'Kata rahasia: ' + letters.map(ch => guessed.has(ch) ? ch : 'kosong').join(', '));

  el.usedLabel.textContent = `${guessed.size} / 26`;
  el.lifeLabel.textContent = `NYAWA ${pad(MAX_MISTAKES - mistakes)}`;
  el.lifePips.replaceChildren(...Array.from({ length: MAX_MISTAKES }, (_, i) => {
    const pip = document.createElement('i');
    pip.className = i < mistakes ? 'pip lost' : 'pip';
    return pip;
  }));

  document.querySelectorAll('.bodypart').forEach(part => {
    part.classList.toggle('show', Number(part.dataset.part) <= mistakes);
  });
  el.robotFace.classList.toggle('show', mistakes >= 1);

  el.securityTitle.textContent = mistakes >= 4 ? 'BAHAYA: SERVER KRITIS' : mistakes ? 'SISTEM TERGANGGU' : 'SISTEM AMAN';
  el.securityText.textContent = mistakes
    ? `${mistakes} kesalahan terdeteksi. Sisa ${MAX_MISTAKES - mistakes} nyawa.`
    : 'Rak berjalan normal. Tebak hurufnya.';

  document.querySelectorAll('.key').forEach(button => {
    const letter = button.dataset.letter;
    const used = guessed.has(letter);
    button.disabled = used || state.locked;
    button.classList.toggle('correct', used && current.word.includes(letter));
    button.classList.toggle('wrong', used && !current.word.includes(letter));
  });

  el.score.textContent = pad(state.score, 4);
  el.streak.textContent = state.streak;
  el.highScore.textContent = pad(readHighScore(), 4);
}

// Memproses tebakan dari keyboard virtual maupun keyboard fisik.
function guess(letter) {
  if (state.locked || state.guessed.has(letter)) return;
  state.guessed.add(letter);
  const hit = state.current.word.includes(letter);
  if (!hit) state.mistakes++;
  render();

  if (state.mistakes >= MAX_MISTAKES) { finish(false); return; }
  if ([...state.current.word].every(ch => state.guessed.has(ch))) { finish(true); return; }
  announce(hit ? `${letter} benar.` : `${letter} salah. Sisa ${MAX_MISTAKES - state.mistakes} nyawa.`);
}

function finish(win) {
  state.locked = true;
  let gained = 0;
  if (win) {
    gained = (BASE_POINTS[state.current.difficulty] || 100)
      + (MAX_MISTAKES - state.mistakes) * 10
      + state.streak * 10;
    state.score += gained;
    state.streak++;
    state.wins++;
  } else {
    state.streak = 0;
  }
  if (state.score > readHighScore()) saveHighScore(state.score);
  render();

  const isLast = state.index + 1 >= state.order.length;
  el.modal.classList.toggle('lose', !win);
  el.modalIcon.textContent = win ? '✓' : '×';
  el.modalEyebrow.textContent = win ? `+${gained} skor · streak ${state.streak}` : 'Streak direset';
  el.modalTitle.textContent = win ? 'Server selamat!' : 'Server tumbang';
  el.modalWord.textContent = state.current.word;
  el.modalLabel.textContent = 'Apa itu?';
  el.modalMessage.textContent = state.current.hint;
  el.modalNext.textContent = isLast ? 'Lihat hasil' : 'Kata berikutnya';
  el.modalReset.textContent = 'Mulai ulang';
  el.modalReset.hidden = false;
  openModal('result');
  announce(`${win ? 'Server selamat' : 'Server tumbang'}. Jawabannya ${state.current.word}.`);
}

function showSummary() {
  const high = readHighScore();
  el.modal.classList.remove('lose');
  el.modalIcon.textContent = '★';
  el.modalEyebrow.textContent = 'Sesi selesai';
  el.modalTitle.textContent = `${state.wins} / ${state.order.length} server selamat`;
  el.modalWord.textContent = `SKOR ${pad(state.score, 4)}`;
  el.modalLabel.textContent = 'Ringkasan';
  el.modalMessage.textContent = state.score >= high && state.score > 0
    ? 'Rekor baru! Skor ini jadi high score kamu.'
    : `High score kamu ${high}. Coba kalahkan di sesi berikutnya.`;
  el.modalNext.textContent = 'Main lagi';
  el.modalReset.hidden = true;
  openModal('summary');
  announce(`Sesi selesai. Skor akhir ${state.score}.`);
}

// Lanjut ke kata berikutnya, atau ke ringkasan kalau sudah kata terakhir.
function advance() {
  if (state.index + 1 >= state.order.length) { showSummary(); return; }
  state.index++;
  startRound();
}

// Tombol utama modal (dan Enter saat modal terbuka).
function primaryAction() {
  if (state.modalMode === 'summary') newSession();
  else advance();
}

// Lewati kata di tengah ronde: tanpa poin, streak putus.
function skip() {
  if (!state.locked) {
    state.streak = 0;
    announce(`Kata dilewati. Jawabannya ${state.current.word}.`);
  }
  advance();
}

function resetSession() {
  if (state.score > 0 && !confirm('Mulai ulang dari awal? Skor sesi ini akan hilang.')) return;
  newSession();
}

let focusBeforeModal = null;
function openModal(mode) {
  state.modalMode = mode;
  if (el.modal.classList.contains('hidden')) focusBeforeModal = document.activeElement;
  el.modal.classList.remove('hidden');
  el.modalNext.focus();
}
function closeModal() {
  if (el.modal.classList.contains('hidden')) return;
  state.modalMode = null;
  el.modal.classList.add('hidden');
  if (focusBeforeModal && document.contains(focusBeforeModal)) focusBeforeModal.focus();
  else if (document.activeElement && el.modal.contains(document.activeElement)) document.activeElement.blur();
  focusBeforeModal = null;
}

// Fokus tetap di dalam modal selama terbuka.
function trapFocus(event) {
  const buttons = [el.modalNext, el.modalReset].filter(b => !b.hidden);
  const first = buttons[0];
  const last = buttons[buttons.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  else if (!el.modal.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
}

document.addEventListener('keydown', event => {
  // Shortcut browser (Ctrl+R, Cmd+C, dst.) bukan tebakan.
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  if (!el.modal.classList.contains('hidden')) {
    if (event.key === 'Tab') trapFocus(event);
    // Enter pada tombol sudah memicu klik tombol itu sendiri; jangan dobel.
    else if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) {
      event.preventDefault();
      primaryAction();
    }
    return;
  }

  if (event.repeat) return;
  if (/^[a-z]$/i.test(event.key)) guess(event.key.toUpperCase());
});

el.nextBtn.addEventListener('click', skip);
el.resetBtn.addEventListener('click', resetSession);
el.modalNext.addEventListener('click', primaryAction);
el.modalReset.addEventListener('click', resetSession);

newSession();
