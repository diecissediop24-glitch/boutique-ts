import './style.css'

import { catalogue } from "./catalogue";
import { formatPrix, trierProduits, estTri } from "./outils";
import type { Produit, LignePanier, Tri } from "./types";

import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  totalPanier,
  quantiteDans,
  changerQuantite,
  codeValide,
  resumeCommande,
} from "./panier";
function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);

  if (!element) {
    throw new Error(
      `Élément ${selecteur} introuvable : vérifiez index.html`
    );
  }

  return element;
}
const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");

const listePanier = trouver<HTMLUListElement>("#lignes-panier");

const zoneTotal = trouver<HTMLElement>("#total");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");
const formulairePromo = trouver<HTMLFormElement>("#form-promo");
const champCodePromo = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");

const compteur = trouver<HTMLSpanElement>("#compteur");
const messagePanierVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonViderPanier = trouver<HTMLButtonElement>("#vider-panier");

const champRecherche = trouver<HTMLInputElement>("#recherche");

const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const filtreTri = trouver<HTMLSelectElement>("#tri");
let panier: LignePanier[] = JSON.parse(
  localStorage.getItem("panier") || "[]"
);
let tri: Tri = "aucun";

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "-";

  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
    afficherCatalogue();
  });

  const quantite = document.createElement("span");
  quantite.textContent = ` ${ligne.quantite} `;

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled =
    quantiteDans(panier, ligne.produit.id) >= ligne.produit.stock;

  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
    afficherCatalogue();
  });

  const nom = document.createElement("span");
  nom.textContent = ` ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)} `;

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";

  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  li.append(
    boutonMoins,
    quantite,
    boutonPlus,
    nom,
    boutonRetirer
  );

  return li;
}

function afficherPanier(): void {
  localStorage.setItem("panier", JSON.stringify(panier));
  const lignes = panier.map(creerLignePanier);

  listePanier.replaceChildren(...lignes);
const resume = resumeCommande(panier, champCodePromo.value);

zoneSousTotal.textContent = formatPrix(resume.sousTotal);
zoneRemise.textContent = formatPrix(resume.remise);

zoneLivraison.textContent =
  resume.livraison === 0
    ? "Offerte"
    : formatPrix(resume.livraison);

zoneTotal.textContent = formatPrix(resume.total);

  compteur.textContent = String(nombreArticles(panier));
  messagePanierVide.hidden = panier.length > 0;
boutonViderPanier.disabled = panier.length === 0;
}
function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  const produitsFiltres = catalogue.filter((produit) => {
    const correspondCategorie =
      categorie === "toutes" || produit.categorie === categorie;

    const correspondRecherche =
      produit.nom.toLowerCase().includes(recherche);

    return correspondCategorie && correspondRecherche;
  });

  return trierProduits(produitsFiltres, tri);
}
function creerCarte(produit: Produit): HTMLElement {
  const article = document.createElement("article");
  article.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const stock = document.createElement("p");
  const reste = produit.stock - quantiteDans(panier, produit.id);

  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
  } else if (reste <= 3) {
    stock.textContent = `Plus que ${reste} disponible(s)`;
  } else {
    stock.textContent = `En stock : ${reste}`;
  }

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    bouton.textContent = "Ajouter au panier";
  }

  bouton.addEventListener("click", () => {
    panier = ajouterAuPanier(panier, produit);
    afficherPanier();
    afficherCatalogue();
  });

  article.append(titre, prix, stock, bouton);

  return article;
}
function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length === 0) {
    zoneCatalogue.textContent =
      "Aucun produit ne correspond à votre recherche.";
    return;
  }

  const cartes = produits.map(creerCarte);
  zoneCatalogue.replaceChildren(...cartes);
}


afficherCatalogue();
champRecherche.addEventListener("input", afficherCatalogue);

filtreCategorie.addEventListener("change", afficherCatalogue);
filtreTri.addEventListener("change", () => {
  const choixTri = filtreTri.value;

  if (estTri(choixTri)) {
    tri = choixTri;
    afficherCatalogue();
  }
});
afficherPanier();
boutonViderPanier.addEventListener("click", () => {
  const confirmation = confirm("Voulez-vous vraiment vider le panier ?");

  if (confirmation) {
    panier = [];
    afficherPanier();
  }
});
formulairePromo.addEventListener("submit", (event) => {
  event.preventDefault();

  if (codeValide(champCodePromo.value)) {
    messagePromo.textContent =
      "Code TERANGA10 appliqué : 10% de remise.";
  } else {
    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});




