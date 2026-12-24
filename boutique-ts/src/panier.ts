import type { LignePanier, Produit } from "./types";
export function ajouterAuPanier(
  panier: LignePanier[],
  produit: Produit
): LignePanier[] {

   const quantiteActuelle = quantiteDans(panier, produit.id);

if (quantiteActuelle >= produit.stock) {
  return panier;
}
  const existe = panier.some(
    (ligne) => ligne.produit.id === produit.id
  );

  if (!existe) {
    return [...panier, { produit, quantite: 1 }];
  }

  return panier.map((ligne) =>
    ligne.produit.id === produit.id
      ? { ...ligne, quantite: ligne.quantite + 1 }
      : ligne
  );
}
export function quantiteDans(
  panier: LignePanier[],
  idProduit: number
): number {
  const ligne = panier.find(
    (ligne) => ligne.produit.id === idProduit
  );

  return ligne ? ligne.quantite : 0;
}

export function retirerDuPanier(
  panier: LignePanier[],
  id: number
): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== id);
}

export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.quantite,
    0
  );
}

export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.produit.prix * ligne.quantite,
    0
  );
}
export function changerQuantite(
  panier: LignePanier[],
  idProduit: number,
  ecart: number
): LignePanier[] {
  return panier
    .map((ligne) =>
      ligne.produit.id === idProduit
        ? {
            ...ligne,
            quantite: Math.min(
              ligne.produit.stock,
              ligne.quantite + ecart
            ),
          }
        : ligne
    )
    .filter((ligne) => ligne.quantite > 0);
}