# Rolling 90

Compteur de jours Schengen (90 jours sur 180). Application web gratuite et open source, sans pub, compte ni suivi. React Native for Web avec Expo SDK 58. Répondre en français ; l'interface est en anglais britannique.

## État au 24 décembre 2026
- Publié : https://dmouha.github.io/rolling90/ (GitHub Actions, `.github/workflows/pages.yml`, à chaque push sur main).
- Web uniquement : le code Android/iOS et le workflow APK ont été retirés (l'historique git a été réduit à un commit le 24 décembre 2026).
- Phases 1 à 5 faites : gratuit, design « passeport », défauts du concurrent, sept langues (`src/lib/strings.ts`), PWA hors ligne.
- Vérifié sur l'adresse publique, dans Chrome sur PC (mode mobile) : ajout, voyage futur, calendrier, sept langues, PDF, sauvegarde puis restauration, hors ligne. Mise à jour sans perte vérifiée en local.
- Jamais vérifié : iPhone (Safari et écran d'accueil), Android sur l'adresse publique (installation, mode avion, partage du PDF), ajout du .ics à un agenda, affichage sous Windows.
- Traductions non relues par des natifs (liste dans CONTRIBUTING.md). Le PDF est une image par page : son texte n'est pas sélectionnable.
- Une page interne rechargée avant que le service worker soit installé reçoit le code HTTP 404 (l'app s'affiche quand même).
- Installation proposée à l'accueil sur iPhone, Android et ordinateur (bouton « Install » si le navigateur le permet, sinon les étapes). Bouton réel du navigateur jamais essayé sur un appareil.
- `SUPPORT_EMAIL` et `PRIVACY_URL` vides.

## Engagements
| # | Engagement | État | Preuve |
|---|---|---|---|
| 1 | Voyages futurs gratuits, illimités et modifiables | Fait | `test/state.test.mjs` (500 voyages futurs gardés) ; essai Chrome : 30 voyages futurs, un modifié ; plus aucun code d'achat |
| 2 | Calcul identique au calculateur officiel | Fait pour la durée maximale (mode « Planning ») | `test/eu.test.mjs` : 20 cas relevés sur le calculateur de la Commission ; son mode « Control » n'est pas comparé |
| 3 | Jours récupérés expliqués, avec date et voyage | Fait | `test/core.test.mjs` (« the days coming back… ») ; `docs/preuves/today.png` |
| 4 | Aucun voyage perdu après une mise à jour | Fait pour les formats existants | `test/state.test.mjs` (anciens formats). Si une version ne sait pas lire un voyage, l'original est gardé sous `rolling90.kept` (non testé) |
| 5 | Sauvegarde puis restauration complète | Fait sur PC, pas sur téléphone | `test/state.test.mjs` ; `docs/preuves/restore-preview.png`, `restored.png` |
| 6 | Pays et titre sur chaque voyage | Fait | `docs/preuves/trips.png`, `pdf-3-1.png` |
| 7 | PDF correct dans chaque langue | Fait, traductions à relire | PDF généré dans les sept langues ; turc, russe et arabe contrôlés à l'œil (`docs/preuves/pdf-languages.png`) |

## Prochaines étapes
1. Essais sur iPhone et Android réels depuis l'adresse publique.
2. Relecture des traductions par des natifs.

## Règles
- `src/lib/core.ts` est la source de vérité du calcul. Ne pas en changer les règles ; toute modification passe par un test.
- Les jours d'arrivée et de départ comptent. Les dates sont des numéros de jour, jamais des `Date` locales.
- Installer les paquets avec `npx expo install`. Vérifier les API dans la doc de la version : https://docs.expo.dev/versions/v58.0.0/
- Avant chaque commit : `npm test && npm run typecheck`.
- Tester en local avant de pousser.
- Aucun secret dans le dépôt.
