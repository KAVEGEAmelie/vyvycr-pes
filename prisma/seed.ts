/**
 * Seed Prisma — La P'tite Crêperie
 *
 * Lance avec : npm run db:seed
 *
 * Ce script vide les tables puis recrée un jeu de données réaliste :
 * - 1 admin owner (email: owner@creperie.tg, password: changeme123)
 * - 5 zones de livraison (Lomé)
 * - 3 catégories (sucrées, salées, gaufres)
 * - 13 garnitures (sucré + salé)
 * - 11 produits avec leurs compatibilités garnitures
 * - 2 codes promo (inactifs, prêts à activer plus tard)
 * - 3 commandes d'exemple à différents statuts
 */

import {
  PrismaClient,
  AdminRole,
  ToppingType,
  OrderStatus,
  OrderChannel,
  PaymentMode,
  Locale,
  PromoType,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ---------------------------------------------------------------------
//  Helpers
// ---------------------------------------------------------------------

type I18n = { fr: string; en: string };

const i18n = (fr: string, en: string): I18n => ({ fr, en });

async function clean() {
  console.log("🧹 Nettoyage des tables...");
  // Ordre inverse des dépendances
  await prisma.itemTopping.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productTopping.deleteMany();
  await prisma.product.deleteMany();
  await prisma.topping.deleteMany();
  await prisma.category.deleteMany();
  await prisma.deliveryZone.deleteMany();
  await prisma.user.deleteMany();
  await prisma.promoCode.deleteMany();
  await prisma.admin.deleteMany();
}

// ---------------------------------------------------------------------
//  Seed principal
// ---------------------------------------------------------------------

async function main() {
  await clean();

  // -------------------------------------------------------------------
  // ADMINS
  // -------------------------------------------------------------------
  console.log("👤 Création de l'admin owner...");
  const ownerPassword = await bcrypt.hash("changeme123", 10);
  await prisma.admin.create({
    data: {
      nom: "Propriétaire",
      email: "owner@creperie.tg",
      passwordHash: ownerPassword,
      role: AdminRole.OWNER,
    },
  });
  console.log("   → owner@creperie.tg / changeme123 (À CHANGER EN PROD)");

  // -------------------------------------------------------------------
  // ZONES DE LIVRAISON (Lomé)
  // -------------------------------------------------------------------
  console.log("🛵 Création des zones de livraison...");
  const zones = await Promise.all([
    prisma.deliveryZone.create({
      data: { nomI18n: i18n("Bè", "Be"), prixLivraison: 500 },
    }),
    prisma.deliveryZone.create({
      data: { nomI18n: i18n("Tokoin", "Tokoin"), prixLivraison: 800 },
    }),
    prisma.deliveryZone.create({
      data: { nomI18n: i18n("Centre-ville", "Downtown"), prixLivraison: 700 },
    }),
    prisma.deliveryZone.create({
      data: { nomI18n: i18n("Adidogomé", "Adidogome"), prixLivraison: 1000 },
    }),
    prisma.deliveryZone.create({
      data: { nomI18n: i18n("Agoé", "Agoe"), prixLivraison: 1500 },
    }),
  ]);
  const [zoneBe, zoneTokoin, zoneCentre, zoneAdidogome, zoneAgoe] = zones;

  // -------------------------------------------------------------------
  // CATÉGORIES
  // -------------------------------------------------------------------
  console.log("📁 Création des catégories...");
  const catSucrees = await prisma.category.create({
    data: {
      nomI18n: i18n("Crêpes sucrées", "Sweet pancakes"),
      slug: "crepes-sucrees",
      ordre: 1,
    },
  });
  const catSalees = await prisma.category.create({
    data: {
      nomI18n: i18n("Crêpes salées", "Savory pancakes"),
      slug: "crepes-salees",
      ordre: 2,
    },
  });
  const catGaufres = await prisma.category.create({
    data: {
      nomI18n: i18n("Gaufres", "Waffles"),
      slug: "gaufres",
      ordre: 3,
    },
  });

  // -------------------------------------------------------------------
  // GARNITURES
  // -------------------------------------------------------------------
  console.log("🍓 Création des garnitures...");

  // Garnitures sucrées
  const tNutella = await prisma.topping.create({
    data: { nomI18n: i18n("Nutella", "Nutella"), prixSupplement: 200, type: ToppingType.SUCRE },
  });
  const tBanane = await prisma.topping.create({
    data: { nomI18n: i18n("Banane", "Banana"), prixSupplement: 150, type: ToppingType.SUCRE },
  });
  const tChantilly = await prisma.topping.create({
    data: { nomI18n: i18n("Chantilly", "Whipped cream"), prixSupplement: 200, type: ToppingType.SUCRE },
  });
  const tFraise = await prisma.topping.create({
    data: { nomI18n: i18n("Fraise", "Strawberry"), prixSupplement: 300, type: ToppingType.SUCRE },
  });
  const tSucreGlace = await prisma.topping.create({
    data: { nomI18n: i18n("Sucre glace", "Icing sugar"), prixSupplement: 0, type: ToppingType.SUCRE },
  });
  const tConfiture = await prisma.topping.create({
    data: { nomI18n: i18n("Confiture", "Jam"), prixSupplement: 150, type: ToppingType.SUCRE },
  });
  const tSiropErable = await prisma.topping.create({
    data: { nomI18n: i18n("Sirop d'érable", "Maple syrup"), prixSupplement: 250, type: ToppingType.SUCRE },
  });

  // Garnitures salées
  const tJambon = await prisma.topping.create({
    data: { nomI18n: i18n("Jambon", "Ham"), prixSupplement: 500, type: ToppingType.SALE },
  });
  const tFromage = await prisma.topping.create({
    data: { nomI18n: i18n("Fromage", "Cheese"), prixSupplement: 400, type: ToppingType.SALE },
  });
  const tOeuf = await prisma.topping.create({
    data: { nomI18n: i18n("Œuf", "Egg"), prixSupplement: 200, type: ToppingType.SALE },
  });
  const tChampignons = await prisma.topping.create({
    data: { nomI18n: i18n("Champignons", "Mushrooms"), prixSupplement: 300, type: ToppingType.SALE },
  });
  const tTomate = await prisma.topping.create({
    data: { nomI18n: i18n("Tomate", "Tomato"), prixSupplement: 150, type: ToppingType.SALE },
  });
  const tOignons = await prisma.topping.create({
    data: { nomI18n: i18n("Oignons", "Onions"), prixSupplement: 100, type: ToppingType.SALE },
  });

  const toppingsSucres = [tNutella, tBanane, tChantilly, tFraise, tSucreGlace, tConfiture, tSiropErable];
  const toppingsSales = [tJambon, tFromage, tOeuf, tChampignons, tTomate, tOignons];

  // -------------------------------------------------------------------
  // PRODUITS
  // -------------------------------------------------------------------
  console.log("🥞 Création des produits...");

  // --- Crêpes sucrées ---
  const pBeurreSucre = await prisma.product.create({
    data: {
      categoryId: catSucrees.id,
      nomI18n: i18n("Crêpe Beurre Sucre", "Butter Sugar Pancake"),
      descriptionI18n: i18n(
        "La classique : crêpe artisanale au beurre fondu et sucre glace.",
        "The classic : artisanal pancake with melted butter and icing sugar.",
      ),
      prixBase: 800,
    },
  });
  const pNutella = await prisma.product.create({
    data: {
      categoryId: catSucrees.id,
      nomI18n: i18n("Crêpe Nutella", "Nutella Pancake"),
      descriptionI18n: i18n(
        "Crêpe généreusement garnie de Nutella.",
        "Pancake generously filled with Nutella.",
      ),
      prixBase: 1200,
    },
  });
  const pChocoBanane = await prisma.product.create({
    data: {
      categoryId: catSucrees.id,
      nomI18n: i18n("Crêpe Choco-Banane", "Choco-Banana Pancake"),
      descriptionI18n: i18n(
        "Chocolat fondu et bananes fraîches du Togo.",
        "Melted chocolate and fresh Togolese bananas.",
      ),
      prixBase: 1500,
    },
  });
  const pConfiture = await prisma.product.create({
    data: {
      categoryId: catSucrees.id,
      nomI18n: i18n("Crêpe Confiture maison", "Homemade Jam Pancake"),
      descriptionI18n: i18n(
        "Crêpe à la confiture artisanale (fraise, mangue ou ananas selon saison).",
        "Pancake with homemade jam (strawberry, mango or pineapple depending on season).",
      ),
      prixBase: 1000,
    },
  });

  // --- Crêpes salées ---
  const pJambonFromage = await prisma.product.create({
    data: {
      categoryId: catSalees.id,
      nomI18n: i18n("Crêpe Jambon-Fromage", "Ham & Cheese Pancake"),
      descriptionI18n: i18n(
        "Crêpe au sarrasin avec jambon et fromage fondu.",
        "Buckwheat pancake with ham and melted cheese.",
      ),
      prixBase: 2000,
    },
  });
  const pComplete = await prisma.product.create({
    data: {
      categoryId: catSalees.id,
      nomI18n: i18n("Crêpe Complète", "Complete Pancake"),
      descriptionI18n: i18n(
        "Jambon, fromage et œuf au plat. Le grand classique breton.",
        "Ham, cheese and fried egg. The Breton classic.",
      ),
      prixBase: 2500,
    },
  });
  const pChampignons = await prisma.product.create({
    data: {
      categoryId: catSalees.id,
      nomI18n: i18n("Crêpe Champignons-Fromage", "Mushroom & Cheese Pancake"),
      descriptionI18n: i18n(
        "Champignons poêlés, fromage fondu et persil.",
        "Pan-fried mushrooms, melted cheese and parsley.",
      ),
      prixBase: 2200,
    },
  });

  // --- Gaufres ---
  const pGaufreNature = await prisma.product.create({
    data: {
      categoryId: catGaufres.id,
      nomI18n: i18n("Gaufre Nature", "Plain Waffle"),
      descriptionI18n: i18n(
        "Gaufre liégeoise dorée, croustillante et moelleuse.",
        "Golden Liège waffle, crispy outside and soft inside.",
      ),
      prixBase: 1000,
    },
  });
  const pGaufreSucre = await prisma.product.create({
    data: {
      categoryId: catGaufres.id,
      nomI18n: i18n("Gaufre Sucre Glace", "Icing Sugar Waffle"),
      descriptionI18n: i18n(
        "Notre gaufre maison saupoudrée de sucre glace.",
        "Our homemade waffle dusted with icing sugar.",
      ),
      prixBase: 1200,
    },
  });
  const pGaufreNutella = await prisma.product.create({
    data: {
      categoryId: catGaufres.id,
      nomI18n: i18n("Gaufre Nutella", "Nutella Waffle"),
      descriptionI18n: i18n(
        "Gaufre tiède recouverte de Nutella fondu.",
        "Warm waffle covered with melted Nutella.",
      ),
      prixBase: 1500,
    },
  });
  const pGaufreBananeChoco = await prisma.product.create({
    data: {
      categoryId: catGaufres.id,
      nomI18n: i18n("Gaufre Banane-Choco", "Banana-Choco Waffle"),
      descriptionI18n: i18n(
        "Gaufre, bananes fraîches et coulis de chocolat.",
        "Waffle with fresh bananas and chocolate sauce.",
      ),
      prixBase: 1800,
    },
  });

  const produitsSucres = [pBeurreSucre, pNutella, pChocoBanane, pConfiture];
  const produitsSales = [pJambonFromage, pComplete, pChampignons];
  const produitsGaufres = [pGaufreNature, pGaufreSucre, pGaufreNutella, pGaufreBananeChoco];

  // -------------------------------------------------------------------
  // COMPATIBILITÉS PRODUITS / GARNITURES
  // -------------------------------------------------------------------
  console.log("🔗 Création des compatibilités produits-garnitures...");

  // Toutes les crêpes sucrées et gaufres acceptent toutes les garnitures sucrées
  for (const product of [...produitsSucres, ...produitsGaufres]) {
    for (const topping of toppingsSucres) {
      await prisma.productTopping.create({
        data: {
          productId: product.id,
          toppingId: topping.id,
          inclus: false,
        },
      });
    }
  }

  // Toutes les crêpes salées acceptent toutes les garnitures salées
  for (const product of produitsSales) {
    for (const topping of toppingsSales) {
      const isJambonFromage = product.id === pJambonFromage.id && [tJambon.id, tFromage.id].includes(topping.id);
      const isComplete = product.id === pComplete.id && [tJambon.id, tFromage.id, tOeuf.id].includes(topping.id);
      const isChampi = product.id === pChampignons.id && [tChampignons.id, tFromage.id].includes(topping.id);
      const inclus = isJambonFromage || isComplete || isChampi;
      await prisma.productTopping.create({
        data: {
          productId: product.id,
          toppingId: topping.id,
          inclus,
        },
      });
    }
  }

  // -------------------------------------------------------------------
  // PROMO CODES (inactifs, prêts à activer)
  // -------------------------------------------------------------------
  console.log("🎟️  Création de codes promo d'exemple (inactifs)...");
  await prisma.promoCode.create({
    data: {
      code: "BIENVENUE10",
      typeReduction: PromoType.POURCENTAGE,
      valeur: 10,
      minCommande: 2000,
      dateDebut: new Date("2026-01-01"),
      dateFin: new Date("2026-12-31"),
      actif: false,
    },
  });
  await prisma.promoCode.create({
    data: {
      code: "LIVRAISON_GRATUITE",
      typeReduction: PromoType.FIXE,
      valeur: 1500,
      minCommande: 5000,
      dateDebut: new Date("2026-01-01"),
      dateFin: new Date("2026-12-31"),
      actif: false,
    },
  });

  // -------------------------------------------------------------------
  // COMMANDES D'EXEMPLE (pour avoir un dashboard pré-rempli)
  // -------------------------------------------------------------------
  console.log("📦 Création de commandes d'exemple...");

  // Commande 1 : Reçue, non payée, via WhatsApp
  await prisma.order.create({
    data: {
      numero: "CMD-2026-0042",
      nomClient: "Joana K.",
      telephoneClient: "+22890123456",
      adresseLivraison: "Rue des Cocotiers, Bè-Apédokoé, près de la pharmacie Centrale",
      deliveryZoneId: zoneBe.id,
      fraisLivraison: 500,
      sousTotal: 6000,
      total: 6500,
      statut: OrderStatus.RECUE,
      estPayee: false,
      modePaiement: PaymentMode.ESPECES_LIVRAISON,
      canal: OrderChannel.WHATSAPP,
      locale: Locale.FR,
      commentaire: "Bien chaud SVP",
      items: {
        create: [
          {
            productId: pChocoBanane.id,
            nomSnapshot: "Crêpe Choco-Banane",
            prixSnapshot: 1500,
            quantite: 2,
            toppings: {
              create: [
                { toppingId: tNutella.id, prixSnapshot: 200 },
                { toppingId: tFraise.id, prixSnapshot: 300 },
              ],
            },
          },
          {
            productId: pGaufreBananeChoco.id,
            nomSnapshot: "Gaufre Banane-Choco",
            prixSnapshot: 1800,
            quantite: 1,
            toppings: {
              create: [{ toppingId: tChantilly.id, prixSnapshot: 200 }],
            },
          },
        ],
      },
    },
  });

  // Commande 2 : En préparation, payée, via Web
  await prisma.order.create({
    data: {
      numero: "CMD-2026-0039",
      nomClient: "Mawu D.",
      telephoneClient: "+22897123456",
      adresseLivraison: "Boulevard Jean-Paul II, Agoé-Nyivé, immeuble bleu en face du marché",
      deliveryZoneId: zoneAgoe.id,
      fraisLivraison: 1500,
      sousTotal: 6300,
      total: 7800,
      statut: OrderStatus.EN_PREPARATION,
      estPayee: true,
      modePaiement: PaymentMode.MOBILE_MONEY,
      canal: OrderChannel.WEB,
      locale: Locale.FR,
      tempsEstimeMin: 25,
      items: {
        create: [
          {
            productId: pNutella.id,
            nomSnapshot: "Crêpe Nutella",
            prixSnapshot: 1200,
            quantite: 4,
            toppings: {
              create: [{ toppingId: tBanane.id, prixSnapshot: 150 }],
            },
          },
        ],
      },
    },
  });

  // Commande 3 : Livrée et payée, via Web (anglophone)
  await prisma.order.create({
    data: {
      numero: "CMD-2026-0036",
      nomClient: "Sarah Mensah",
      telephoneClient: "+22899876543",
      adresseLivraison: "Avenue de la Paix, Bè, near the British Council",
      deliveryZoneId: zoneBe.id,
      fraisLivraison: 500,
      sousTotal: 4000,
      total: 4500,
      statut: OrderStatus.LIVREE,
      estPayee: true,
      modePaiement: PaymentMode.ESPECES_LIVRAISON,
      canal: OrderChannel.WEB,
      locale: Locale.EN,
      items: {
        create: [
          {
            productId: pNutella.id,
            nomSnapshot: "Nutella Pancake",
            prixSnapshot: 1200,
            quantite: 2,
            toppings: {
              create: [{ toppingId: tBanane.id, prixSnapshot: 150 }],
            },
          },
          {
            productId: pGaufreNature.id,
            nomSnapshot: "Plain Waffle",
            prixSnapshot: 1000,
            quantite: 1,
            toppings: {
              create: [{ toppingId: tSucreGlace.id, prixSnapshot: 0 }],
            },
          },
        ],
      },
    },
  });

  // -------------------------------------------------------------------
  // BILAN
  // -------------------------------------------------------------------
  const stats = await Promise.all([
    prisma.admin.count(),
    prisma.deliveryZone.count(),
    prisma.category.count(),
    prisma.topping.count(),
    prisma.product.count(),
    prisma.productTopping.count(),
    prisma.promoCode.count(),
    prisma.order.count(),
  ]);

  console.log("\n✅ Seed terminé avec succès !");
  console.log("───────────────────────────────");
  console.log(`   ${stats[0]} admin(s)`);
  console.log(`   ${stats[1]} zone(s) de livraison`);
  console.log(`   ${stats[2]} catégorie(s)`);
  console.log(`   ${stats[3]} garniture(s)`);
  console.log(`   ${stats[4]} produit(s)`);
  console.log(`   ${stats[5]} compatibilité(s) produit-garniture`);
  console.log(`   ${stats[6]} code(s) promo`);
  console.log(`   ${stats[7]} commande(s) d'exemple`);
  console.log("───────────────────────────────\n");
  console.log("🔑 Accès dashboard :");
  console.log("   Email    : owner@creperie.tg");
  console.log("   Password : changeme123  (⚠️  à changer impérativement)\n");
}

main()
  .catch((e) => {
    console.error("❌ Erreur durant le seed :", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
