# RED-Nord — prototip educațional

Aplicație web realizată cu React și Vite, cu un backend Node.js inclus. Paginile încarcă prin API datele despre servicii, anunțuri, statistici, raioane și întreruperi planificate. Harta folosește Leaflet.

## Pornire locală

Instalează dependențele o singură dată:

```bash
npm install
```

Configurează cheia pentru încărcările administrative:

```bash
cp .env.example .env
```

Deschide `.env` și schimbă `ADMIN_API_KEY` cu o cheie secretă aleasă de tine. Nu trimite cheia nimănui și nu o publica.

Pornește backendul și interfața împreună:

```bash
npm run dev
```

Deschide adresa locală afișată de Vite (de obicei `http://localhost:5173`). Dacă portul este ocupat, Vite va afișa automat următorul port disponibil. Backendul pornește pe portul 8787.

## Încărcarea întreruperilor

Deschide pagina `/admin`, de exemplu `http://localhost:5173/admin`, alege filiala și perioada, selectează PDF-ul oficial și introdu cheia configurată în `.env`. PDF-ul se salvează în `server/data/outage-pdfs/` și apare în selectorul „Programul complet pe filiale” de pe pagina întreruperilor.

Lista de lucrări structurată este servită prin `/api/outages` din `server/data/site-data.json`, inițializat la prima pornire din `db.json`. PDF-urile încărcate sunt disponibile public prin `/api/outage-pdfs`; lista fișierelor și perioadelor se salvează separat în backend.

Formularul „Comunică un deranjament” de pe pagina Contacte trimite sesizarea la `POST /api/reports`. Înregistrările sunt salvate local în `server/data/reports.json` și pot fi consultate din `/admin` cu cheia de administrare. Acest prototip nu expediază sesizarea prin e-mail și nu o transmite automat către RED-Nord.

## Date și limitări

Programul inclus în proiect este demonstrativ și nu se sincronizează automat cu RED-Nord. Verifică datele în anunțurile sau PDF-urile oficiale înainte de publicare. Backendul și fișierul JSON sunt pentru rularea locală a prototipului; pentru publicare online sunt necesare găzduire, stocare persistentă și configurarea sigură a cheii pe server.

Formularul de deranjament salvează sesizările în backend, unde pot fi consultate din `/admin`. Formularul de aviz de racordare doar pregătește un e-mail către binfo@rednord.md; atașează manual PDF-ul completat și semnat înainte să trimiți mesajul. Abonarea la notificări se finalizează în continuare pe formularul oficial RED-Nord.

## Traseu scurt pentru prezentare

1. **Pagina principală** — carusel, contoare animate, meniu și servicii responsive.
2. **Aviz de racordare** — situațiile, actele, modelele și formularul informativ.
3. **Acte de delimitare** — documentele de pregătit și modelele de cerere.
4. **Întreruperi programate** — filtrează după raion și zi; programul este citit din API.
5. **Administrare date (`/admin`)** — încarcă PDF-ul programului unei filiale și consultă sesizările.
6. **Contacte** — caută un oficiu sau apelează un număr afișat.
