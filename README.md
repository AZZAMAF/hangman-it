# Hangman IT — Night-Shift Server Room

Game tebak istilah IT bergaya hangman. Setiap tebakan salah memunculkan satu bagian badan orang hangman. Kesalahan ke-6 berarti game over.

## Cara main

1. Buka `index.html` di browser (tidak perlu instalasi).
2. Tebak huruf lewat tombol di layar atau keyboard fisik.
3. Tebak seluruh kata sebelum 6 kesalahan.

## Skor

- Poin dasar: MUDAH 100, SEDANG 150, SULIT 200
- Bonus +10 per nyawa tersisa dan +10 per streak
- Kalah atau lewati kata: streak direset
- Satu sesi berisi 30 kata, diakhiri ringkasan skor

## Isi

- `index.html` — struktur halaman dan SVG orang hangman (7 tahap)
- `style.css` — tampilan
- `script.js` — bank kata dan logika game
