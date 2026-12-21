# Abū Waraqah Nawfal al-Maġribī — blog

Blog statico realizzato con [Astro](https://astro.build), pubblicato su GitHub Pages tramite GitHub Actions.

- Sito: https://stevemaster478.github.io/scriptorium/
- Pannello di scrittura: https://stevemaster478.github.io/scriptorium/admin/

## Primo deploy

1. Su GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Fai push su `master`: il workflow `.github/workflows/deploy.yml` compila e pubblica il sito.
   Ogni push successivo (anche dal pannello) ripubblica il sito in 1–2 minuti.

> GitHub Pages gratuito richiede un repository **pubblico**.

## Scrivere articoli

### Dal pannello (consigliato)

1. Crea un token: GitHub → Settings → Developer settings → **Fine-grained tokens** → *Generate new token*
   - Repository access: *Only select repositories* → `scriptorium`
   - Permissions: **Contents: Read and write**
2. Apri `/admin/`, scegli **Accedi con Token di Accesso** e incolla il token.
   Il token resta solo nel tuo browser. Chi non ha accesso in scrittura al repository non può pubblicare: i visitatori possono solo leggere.
3. Crea l'articolo, carica gli allegati e salva: il pannello fa un commit e il sito si aggiorna da solo.

Su Chrome/Edge puoi anche lavorare offline con **Lavora con Repository Locale** (poi fai commit e push).

### A mano

Crea un file `.md` (o `.mdx`) in `src/content/blog/`:

```md
---
title: Titolo
titleAr: العنوان        # facoltativo
description: Riassunto breve
pubDate: 2026-12-21
category: aqida          # aqida, manhag, tafsir, hadith, fiqh, sira, tarih (Tārīḫ), luga, fawaid, varie
tags: [Tawḥīd]           # argomenti: compaiono come etichette e in /argomenti/
heroImage: /scriptorium/media/copertina.jpg   # facoltativo
draft: false
attachments:
  - file: /scriptorium/media/lezione-1.mp3
    title: Lezione 1
---

Testo dell'articolo…
```

I file vanno in `public/media/`. Nei file `.mdx` puoi usare questi componenti nel testo:

```mdx
<Quran sura="al-Baqara" ref="2:255" ar="…testo arabo…" en="…trad. al-Hilālī & Muḥsin Ḫān (facoltativa)…" />
<Hadith source="Ṣaḥīḥ al-Buḫārī, n. 1" ar="…testo arabo…" en="…trad. Muḥsin Ḫān (facoltativa)…" />
<Attachment file="/scriptorium/media/x.pdf" title="…" />
```

I passi coranici e i detti profetici non si traducono in italiano: solo testo arabo ed eventualmente la traduzione inglese dei significati di al-Hilālī e Muḥsin Ḫān.

## Scrivere con Obsidian (gratis, senza abbonamento)

La cartella `src/content` è già un *vault* di Obsidian: ciò che scrivi lì compare sul sito al push successivo.

1. Installa [Obsidian](https://obsidian.md) e scegli **Apri cartella come vault** → `src/content`.
2. In **Impostazioni → Plugin della comunità** installa e attiva **Git** (Vinzent03). Con «Commit and sync» pubblichi; il sito si aggiorna da solo in un paio di minuti.
3. Le note nuove vanno in `appunti/`, gli allegati trascinati in `allegati/`. Con **Modelli** (`_modelli/`) inserisci le proprietà di Articolo, Appunto o Domanda.

Funziona la sintassi di Obsidian: `[[collegamenti]]`, `[[nota|testo]]`, `![[file.pdf]]` / `![[foto.jpg|300]]`, callout `> [!note]` (anche `[!quran]`, `[!hadith]`, `[!fawaid]`, `[!dua]`), `==evidenziato==`, `%%commenti nascosti%%`. Le note che citano un'altra nota compaiono sotto «Collegato da».

Gli articoli `.mdx` (quelli con i componenti `<Quran>` e `<Hadith>`) si modificano in Obsidian o in un editor di testo: il pannello `/admin/` mostra solo i file `.md`.

## Da completare (in `src/consts.ts`)

- `PURISTI_URL` — indirizzo del sito dei Puristi Sunniti (finché è vuoto compare «Sito in preparazione»).
- `DRIVE_URL` — cartella Google Drive pubblica (compare in Biblioteca).
- `SOCIAL` — i tuoi profili social.
- `QUESTIONS_ENDPOINT` — indirizzo del Worker delle domande: istruzioni in `worker/README.md`. Finché è vuoto il modulo resta disattivato.

## Allegati supportati

| Tipo | Estensioni | Visualizzazione |
| --- | --- | --- |
| Immagini | jpg, png, webp, avif, gif, svg… | anteprima, apri a tutta pagina, scarica |
| Video | mp4, webm, ogv, mov | lettore integrato, scarica |
| Audio | mp3, ogg, opus, m4a, wav, flac… | lettore integrato, scarica |
| PDF | pdf | sfogliabile nella pagina, scarica |
| Altro | docx, xlsx, epub, zip, txt… | scheda con apri/scarica |

Limiti di GitHub: 100 MB per file, circa 1 GB per l'intero sito. Per audio/video lunghi conviene comprimere (es. MP3 64–96 kbps).

## Privacy, cookie e sicurezza (UE)

- Nessun cookie, nessun tracciamento, nessuna risorsa di terzi: i font sono scaricati in fase di build e serviti dal sito.
  Per questo non serve un banner cookie (Direttiva ePrivacy art. 5.3, Linee guida del Garante 2021).
- Pagine `/privacy/` (art. 13 GDPR), `/cookie/` e `/note-legali/`.
- Content Security Policy restrittiva (`security.csp` di Astro), `referrer` policy, `security.txt`, HTTPS forzato da GitHub Pages.
- **Da completare:** imposta `CONTACT_EMAIL` in `src/consts.ts` con un indirizzo pubblico per le richieste privacy.

## Traslitterazione

I termini arabi seguono la norma DIN 31635 (ā ī ū ṯ ǧ ḥ ḫ ḏ š ṣ ḍ ṭ ẓ ʿ ġ ʾ; articolo sempre `al-`; tāʾ marbūṭa `-a`/`-at`).
Per ʿayn usa `ʿ` (U+02BF), per hamza `ʾ` (U+02BE).

## Comandi

| Comando | Azione |
| --- | --- |
| `pnpm install` | Installa le dipendenze |
| `pnpm dev` | Server di sviluppo su `http://localhost:4321/scriptorium/` (mostra anche le bozze) |
| `pnpm build` | Build di produzione in `dist/` |
| `pnpm preview` | Anteprima della build (con la CSP attiva) |

## Dominio personalizzato

Il sito è già pronto: indirizzo, percorso base, `robots.txt`, `security.txt` e la configurazione del
pannello (`src/admin/config.yml`) vengono presi da GitHub Pages durante la build. Per passare, ad esempio, a `abuwaraqah.io`:

1. Acquista il dominio presso un registrar (es. Cloudflare Registrar, Porkbun, Namecheap).
2. Nei DNS del dominio crea quattro record `A` per `@` verso `185.199.108.153`, `185.199.109.153`,
   `185.199.110.153`, `185.199.111.153` (e, se vuoi, i record `AAAA` indicati da GitHub), più un `CNAME`
   per `www` verso `stevemaster478.github.io`.
3. Su GitHub: **Settings → Pages → Custom domain** → `abuwaraqah.io` → **Save**; quando il controllo DNS
   è verde, attiva **Enforce HTTPS**.
4. Rilancia il deploy (**Actions → Deploy su GitHub Pages → Run workflow**). Il vecchio indirizzo
   `stevemaster478.github.io/scriptorium/` reindirizzerà da solo al nuovo dominio.
