export function formatPrix(prix: number): string {
  return new Intl.NumberFormat("fr-SN", {
    style: "currency",
    currency: "XOF",
  }).format(prix);
}
import type { Produit, Tri } from "./types.ts";
export function trierProduits(
  produits: Produit[],
  tri: Tri
): Produit[] {
  switch (tri) {
    case "aucun":
      return [...produits];

    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);

    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);

    case "nom":
      return produits.toSorted((a, b) =>
        a.nom.localeCompare(b.nom, "fr")
      );
  }
}
export function estTri(valeur: string): valeur is Tri {
  return (
    valeur === "aucun" ||
    valeur === "prix-croissant" ||
    valeur === "prix-decroissant" ||
    valeur === "nom"
  );
}