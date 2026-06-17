# La P'tite Crêperie — Application web & dashboard

Application e-commerce pour crêperie/gauferie au Togo. Commande en ligne et via WhatsApp, dashboard de gestion pour la propriétaire.

## Stack

- **Next.js 15** (App Router) — full-stack, déployable Vercel
- **PostgreSQL** via Neon — serverless, gratuit jusqu'à 0.5 GB
- **Prisma 6** — ORM type-safe
- **next-intl** — i18n FR/EN avec JSONB côté BDD
- **next-pwa** — installable sur mobile, menu en cache offline
- **NextAuth v5** — authentification dashboard + clients optionnels
- **Tailwind CSS + shadcn/ui** — design system
- **Recharts** — graphes pour les stats

## Arborescence prévue

```
creperie-app/
├── prisma/
│   ├── schema.prisma          ✅ Schéma BDD complet
│   └── seed.ts                 # Script de données initiales (à créer)
├── messages/
│   ├── fr.json                 ✅ Traductions UI françaises
│   └── en.json                 ✅ Traductions UI anglaises
├── i18n/
│   └── request.ts              ✅ Config next-intl
├── lib/
│   ├── prisma.ts               ✅ Client Prisma singleton + helper i18n
│   ├── auth.ts                 # Config NextAuth (à créer)
│   ├── utils.ts                # cn(), formatPrice(), etc.
│   └── whatsapp.ts             # Génère les liens wa.me formatés
├── app/
│   ├── layout.tsx              # Layout racine avec NextIntlClientProvider
│   ├── page.tsx                # Home (menu)
│   ├── product/[id]/page.tsx   # Fiche produit
│   ├── cart/page.tsx           # Panier
│   ├── checkout/page.tsx       # Validation
│   ├── order/[numero]/page.tsx # Suivi commande
│   ├── api/
│   │   ├── orders/route.ts     # POST nouvelle commande (idempotence)
│   │   ├── products/route.ts   # GET menu public
│   │   └── webhooks/...        # Future intégration paiement
│   └── (dashboard)/
│       ├── layout.tsx          # Layout admin protégé
│       ├── dashboard/page.tsx  # Vue d'ensemble + kanban
│       ├── orders/[id]/page.tsx
│       ├── menu/page.tsx
│       ├── clients/page.tsx
│       └── stats/page.tsx
├── components/
│   ├── ui/                     # Composants shadcn (button, card, dialog...)
│   ├── client/                 # Composants côté client (menu, panier)
│   └── dashboard/              # Composants côté admin (kanban, table)
├── public/
│   ├── manifest.json           # PWA manifest
│   ├── icons/                  # Icônes PWA (192, 512, etc.)
│   └── products/               # Photos produits (ou via Cloudinary)
├── next.config.ts              ✅ Avec PWA + next-intl
├── package.json                ✅
├── .env.example                ✅
└── README.md                   ✅
```

Les fichiers ✅ sont créés. Le reste se construit au fur et à mesure.

## Mise en route

### 1. Cloner et installer

```bash
npx create-next-app@latest creperie-app --typescript --tailwind --app --no-src-dir
# Copie ensuite les fichiers de ce projet par-dessus

cd creperie-app
npm install
```

### 2. Configurer la base Neon

1. Créer un compte sur [neon.tech](https://neon.tech) (gratuit)
2. Créer un projet, copier l'URL de connexion
3. Copier `.env.example` vers `.env.local` et coller l'URL dans `DATABASE_URL`

### 3. Générer la base

```bash
npm run db:push        # Crée les tables sans migration formelle
# OU
npm run db:migrate     # Crée une migration versionnée (recommandé en prod)
```

### 4. Initialiser shadcn/ui

```bash
npx shadcn@latest init
npx shadcn@latest add button card dialog input label select sonner table tabs toast
```

### 5. Lancer

```bash
npm run dev
```

### 6. Déployer sur Vercel

```bash
npx vercel
```

Configurer les variables d'env dans le dashboard Vercel (mêmes que `.env.local`).

## Points d'attention

### Bilingue (FR/EN)

Les noms et descriptions des produits, catégories, garnitures et zones de livraison sont stockés en **JSONB** :

```ts
// En BDD :
{ fr: "Crêpe Choco-Banane", en: "Choco-Banana Pancake" }

// En code :
import { pickI18n } from "@/lib/prisma";
const nom = pickI18n(product.nomI18n, locale);
```

L'UI (boutons, labels, messages) est traduite via `next-intl` et les fichiers `messages/*.json`.

### Snapshots dans les commandes

Quand une commande est créée, on **fige** le nom et le prix du produit dans `OrderItem.nomSnapshot` et `OrderItem.prixSnapshot`. Comme ça, modifier le menu après coup ne déforme pas l'historique.

### Idempotence PWA

Le champ `Order.clientRequestId` reçoit un UUID généré côté client. Quand la PWA renvoie une commande depuis le cache offline, on détecte les doublons par cet ID. Indispensable quand le réseau est instable.

### Statut vs paiement

Deux dimensions **indépendantes** :
- `statut` (RECUE → EN_PREPARATION → PRETE → EN_LIVRAISON → LIVREE)
- `estPayee` (true/false)

Une commande peut être livrée et impayée (paiement à la livraison qui traîne).

## Roadmap

- [x] Schéma BDD complet
- [x] Setup Next.js + Prisma + next-intl + PWA
- [ ] Composants UI clients (home, fiche produit, panier, checkout)
- [ ] API routes (`/api/orders`, `/api/products`)
- [ ] Auth dashboard avec NextAuth
- [ ] Dashboard owner : kanban, gestion menu, stats
- [ ] Lien WhatsApp avec panier pré-formaté
- [ ] PWA installable + cache offline du menu
- [ ] Intégration paiement (FedaPay / T-Money) — V2
- [ ] Commande offline avec Background Sync — V2
