# 🗂️ LifeQuest — Life Planner

> Première version de **LifeQuest**, mon ERP personnel : elle couvre les projets, le budget, les sous-tâches et le calendrier. Le système de jeu pour la motivation est prévu pour plus tard.

Application web de gestion de projets personnels : suivi d'avancement, budget,
sous-tâches, calendrier et tableau de bord financier global.

**Stack** : Vue 3 (Composition API) · TypeScript strict · Vite · Pinia · Vue Router · Tailwind CSS · date-fns
**Persistance** : SQLite **dans le navigateur** via [sql.js](https://github.com/sql-js/sql.js) (WebAssembly), sauvegardé dans le `localStorage`. Aucun backend.
**Sauvegarde** : export / import au format JSON lisible.

---

## 🚀 Démarrage

```bash
npm install
npm run dev      # serveur de dev (http://localhost:5173)
npm run build    # build de production (vérifie aussi les types)
npm run preview  # prévisualise le build
```

---

## 📦 Architecture

```
src/
├── types/index.ts          # Tout le modèle de données (TypeScript strict)
├── db/
│   ├── schema.ts           # Schéma SQL des tables
│   └── sqlite.ts           # Couche d'accès SQLite (sql.js + persistance)
├── stores/
│   ├── useProjectStore.ts  # State global des projets (Pinia)
│   └── useBankStore.ts     # State du compte bancaire (Pinia)
├── router/index.ts         # Routes (Vue Router, mode hash)
├── utils/
│   ├── format.ts           # Formatage € / progression
│   ├── finance.ts          # Calculs financiers globaux
│   └── io.ts               # Export / import JSON
├── views/
│   ├── ProjectsView.vue    # Liste des projets (groupés A→Z)
│   ├── CalendarView.vue    # Calendrier mensuel global
│   ├── FinancesView.vue    # Tableau de bord financier
│   └── SettingsView.vue    # Import / export / reset
└── components/
    ├── AppSidebar.vue      # Navigation
    ├── ProjectCard.vue     # Carte d'un projet
    ├── AlphaGroup.vue      # Groupe par lettre (accordéon)
    ├── ProjectDetail.vue   # Panneau latéral d'édition
    ├── SubTodoList.vue     # Sous-tâches (drag & drop)
    ├── BudgetModule.vue    # Budget d'un projet
    ├── CalendarModule.vue  # Événements d'un projet
    ├── FinanceDashboard.vue# Synthèse financière
    └── StatusBadge / PriorityBadge / EaseStars / ProgressBar
```

---

## 🗃️ Persistance SQLite

À l'ouverture, `initDatabase()` charge le moteur SQLite (WASM), restaure la base
depuis le `localStorage` (clé `lifeplanner.sqlite`, encodée en base64) ou crée le
schéma. Chaque mutation d'un store réécrit l'état dans les tables puis sérialise
la base. Le binaire WASM est **bundlé localement** (aucun appel réseau externe).

### Format d'export JSON

```jsonc
{
  "version": 1,
  "exportedAt": "2026-06-05T10:00:00.000Z",
  "projects": [ /* Project[] complet : budget, todos, events */ ],
  "bank": { "balance": 1500, "updatedAt": "2026-06-05T10:00:00.000Z" }
}
```

---

## 💡 Fonctionnalités clés

- **Projets** triés A→Z, groupés par lettre (accordéons dépliés par défaut).
- **Statuts colorés** : à faire (bleu) · à refaire (orange) · fait (vert).
- **Facilité** (étoiles /5) et **priorité** (badge coloré).
- **Progression** manuelle (slider) ou **auto** (% de sous-tâches cochées).
- **Sous-tâches** réordonnables par glisser-déposer.
- **Budget** par projet : coût estimé, postes de dépenses, reste à payer.
- **Calendrier mensuel global** : événements cliquables → ouvrent le projet.
- **Tableau de bord financier** : solde, total engagé, argent restant
  (alerte rouge si insuffisant), coût mensuel estimé.
- **Export / import JSON** et **réinitialisation**.

---

## 🔁 Récurrence (moteur partagé avec ToDoToday)

`src/recurrence/` contient le moteur de récurrence, identique à celui de l'application Android ToDoToday :
même format de règle, mêmes résultats. La référence commune est dans `shared/recurrence/` :

- `SPEC.md` : format de la règle (jours, semaines, mois, années ; « le 2e mardi », « le dernier jour » ;
  calendrier fixe ou à partir de la réalisation) et modèle des tâches récurrentes (séries, occurrences) ;
- `vectors.json` : 25 cas de test que **toutes** les implémentations doivent passer.

```bash
npm test   # lance les 25 cas partagés (Vitest)
```

---

Projet personnel — portfolio : https://suzdeloffre.github.io/portfolio-BUT3/
