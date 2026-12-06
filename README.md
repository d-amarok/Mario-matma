# Super Mario – Matematyka (PWA)

Gra platformowa PWA w podejściu **mobile-first**, inspirowana grą Super Mario Bros, stworzona z myślą o ośmiolatkach. Bohater biegnie przez 7 tematycznych kanałów i rur, skacze po blokach `?`, wchodzi do podziemnych rur zagadek i stopniowo ćwiczy matematykę — od prostego dodawania po tabliczkę mnożenia i dzielenie.

## Poziomy i progresja trudności

1. **Kanał 1-1: Słoneczne Rury** — Dodawanie do 20 (`+`)
2. **Kanał 1-2: Podziemne Kanały** — Odejmowanie do 25 (`−`)
3. **Kanał 2-1: Błękitne Wodociągi** — Dodawanie i odejmowanie do 50 (`+ −`)
4. **Kanał 2-2: Szmaragdowe Rury** — Proste mnożenie (`×2, ×3, ×4, ×5, ×10`)
5. **Kanał 3-1: Kraina Chmur i Rur** — Tabliczka mnożenia do 100 (`×`)
6. **Kanał 3-2: Kryształowe Kanały** — Proste dzielenie bez reszty (`÷`)
7. **Finał 4-1: Lawowy Zamek Mistrza** — Wielki Miks wszystkich działań (`+ − × ÷`)

## Integracja z Gemini API (opcjonalna)

Gra działa w **100% offline** bez klucza API. Po dodaniu klucza w menu **⚙️ Ustawienia i Gemini AI**:
- Projekt Google Cloud: **Gemini Project Daniel**
- Domyślny model: `gemini-2.5-flash`
- Klucz zapisywany jest wyłącznie lokalnie w przeglądarce (`localStorage`)
- Wszystkie wywołania (w tym przycisk **Testuj połączenie**) korzystają z SDK `@google/genai` lub nagłówka `Authorization: Bearer` (nigdy z parametru `?key=` w adresie URL)
- Odblokowuje podpowiedzi **Profesora Rurka**, pochwały po ukończeniu poziomu oraz opcjonalne zagadki z fabułą AI.

## Publikacja na GitHub Pages

Projekt jest w pełni statyczny (czysty HTML/CSS/JS, ścieżki względne `./`, plik `.nojekyll`):
1. Wrzuć zawartość folderu do repozytorium na GitHubie (gałąź `main`).
2. W repozytorium wejdź w **Settings → Pages**.
3. Wybierz **Deploy from a branch** → gałąź `main`, folder `/ (root)` i zapisz.
4. Po chwili aplikacja będzie gotowa pod adresem GitHub Pages i możliwa do zainstalowania na telefonie jako PWA (**Dodaj do ekranu głównego**).
