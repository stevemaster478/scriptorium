# Raccolta delle domande

Il sito è statico (GitHub Pages) e non può ricevere dati da solo. Questo piccolo
servizio gratuito su **Cloudflare Workers** riceve il modulo di `/domande/` e
crea una *issue* in un repository GitHub **privato**: solo tu la vedi.

Nessun login per chi scrive, nessun cookie, nessun indirizzo IP salvato.

## Attivazione (circa 10 minuti, una volta sola)

1. **Repository privato** — su GitHub, nell'organizzazione `abuwaraqah`, crea il
   repository `domande` con visibilità *Private* (+ → New repository → Owner: abuwaraqah).
2. **Token** — GitHub → Settings → Developer settings → *Fine-grained tokens* →
   *Resource owner*: `abuwaraqah`, accesso solo al repository `domande`, permesso
   **Issues: Read and write**. Copialo: servirà al punto 4.
3. **Cloudflare** — crea un account gratuito su dash.cloudflare.com.
4. **Pubblica il servizio** dal terminale, in questa cartella:

   ```powershell
   cd worker
   npx wrangler login
   npx wrangler secret put GITHUB_TOKEN
   npx wrangler deploy
   ```

   Il comando finale stampa un indirizzo come
   `https://scriptorium-domande.<nome>.workers.dev`.
5. **Collega il sito** — in `src/consts.ts` scrivi quell'indirizzo in
   `QUESTIONS_ENDPOINT`, poi pubblica il sito. Il modulo si attiva da solo e la
   Content Security Policy autorizza automaticamente quell'indirizzo.

## Pubblicare una risposta

Ogni issue contiene, in fondo, un modello già compilato. Crea un file in
`src/content/domande/` (dal pannello `/admin/` → *Domande*, o da Obsidian),
incolla il modello, scrivi la risposta trasmessa con la sua fonte e pubblica.
Poi chiudi la issue. Le domande non pubblicate vanno cancellate entro 12 mesi
(vedi l'informativa privacy).
