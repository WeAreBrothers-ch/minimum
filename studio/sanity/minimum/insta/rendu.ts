/* Minimum : dessine un visuel Instagram dans un canevas.

   Deux gabarits, tous deux tirés du site (DIRECTION-ARTISTIQUE.md) :

   - « flyer », pour la musique (soirées, DJ, lives YouTube) : la machine à
     flyers du site (js/flyer.js, css/flyer.css), telle que le client l'a
     voulue le 12.12.2026 : en haut un aplat vert juste haut comme son texte
     (plus de rose, une des couleurs du lieu), le nom, qui et d'où, « @MINIMUM » ; dessous la
     photo, le jour, les heures et le prix qui continuent dessus. Tout le
     texte à une seule taille, en capitales. Pas d'étiquette, sauf un état
     (« À revoir », « Complet », « Annulée »), en noir, à la même taille.
     Le portrait d'un artiste est en noir et blanc, l'affiche d'une soirée
     en couleur. Sans image : l'aplat vert fait tout le visuel. L'aplat prend la couleur choisie sur la fiche
     (« Couleur du flyer » : vert acide, rose, orange ou bleu fluo, le client, 15.12.2026).

   - « fiche », pour le cinéma et les événements : fond blanc, l'affiche
     entière, l'étiquette rouge du cinéma, le titre, la ligne de tirets,
     les séances.

   Aucune dépendance : le navigateur suffit. */

import archivoLatinExt from "./fonts/archivo-latin-ext.woff2";
import archivoLatin from "./fonts/archivo-latin.woff2";

export type Teinte = "musique" | "cinema" | "agenda" | "infos" | "argent" | "probleme" | "cadre";
export type Format = "post" | "story" | "carre";

export interface ImageVisuel {
  url: string;
  /** Point d'intérêt de l'image, de 0 à 1 (le visage, par exemple). */
  fx?: number;
  fy?: number;
  /** « couvrir » recadre pour remplir ; « entier » montre toute l'image (une affiche de film). */
  cadrage: "couvrir" | "entier";
  /** Le portrait d'un artiste : en noir et blanc, comme sur les flyers du site. */
  noirEtBlanc?: boolean;
}

export interface Visuel {
  gabarit: "flyer" | "fiche";
  etiquette: { texte: string; teinte: Teinte } | null;
  image: ImageVisuel | null;
  titre: string;
  sousTitre: string | null;
  /** Fiche : les lignes sous les tirets (séances, dates). */
  lignes: string[];
  /** Fiche d'un film : les repères (Durée, Version, Âge…), en cases à côté de l'affiche, comme sur le site. */
  reperes?: Array<{ nom: string; valeur: string }>;
  /** Flyer sans blocs : la date (AAAA-MM-JJ), l'heure de début et celle de fin (HH:MM), écrites « 24.12.26 » et « 23H00–04H00 ». */
  quand: { date: string; heure: string | null; fin?: string | null } | null;
  /** Flyer d'un live ou d'une soirée : les lignes sous le nom, comme sur le site (js/flyer.js) : qui et d'où,
      puis le jour, la formule et les heures, puis le prix. Un groupe vide ne s'écrit pas. */
  blocs?: { qui: string[]; quand: string[]; entree: string | null } | null;
  /** Fiche : à droite du nom du lieu, en bas, le compte Instagram ou le lieu. Le flyer n'a pas de pied : « @MINIMUM » est dans son texte. */
  pied: string;
  /** Flyer : son fond, la couleur choisie sur la fiche (flyer/couleurs.ts) ; sans elle, le vert acide. */
  fond?: string | null;
}

export const FORMATS: Record<Format, { nom: string; largeur: number; hauteur: number; haut: number; bas: number }> = {
  post: { nom: "Post 4:5", largeur: 1080, hauteur: 1350, haut: 0, bas: 0 },
  /* Une story garde le haut et le bas libres : Instagram y pose son interface. */
  story: { nom: "Story 9:16", largeur: 1080, hauteur: 1920, haut: 230, bas: 250 },
  carre: { nom: "Carré 1:1", largeur: 1080, hauteur: 1080, haut: 0, bas: 0 },
};

/* Le code couleur du site (css/jetons.css) : une couleur par rubrique, et le texte qui se lit dessus. */
const NOIR = "#000";
const BLANC = "#fff";
const ROSE = "#f48fbf";
const COULEURS: Record<Exclude<Teinte, "cadre">, { fond: string; texte: string }> = {
  musique: { fond: ROSE, texte: NOIR },
  cinema: { fond: "#a72920", texte: BLANC },
  agenda: { fond: "#f6d82b", texte: NOIR },
  infos: { fond: "#6b1222", texte: BLANC },
  argent: { fond: "#3cab64", texte: NOIR },
  probleme: { fond: "#ff7a2f", texte: NOIR },
};

const POLICE = '"Archivo", "Helvetica Neue", Arial, sans-serif';
/** Graisse du nom et des titres (--graisse-nom). */
const GRAS = 900;
/** Le trait du site (2 px), à l'échelle d'une image de 1080 px. */
const TRAIT = 6;
/** Le vert des flyers du site (--vert-flyer, css/jetons.css), le vert acide voulu par le client le
    13.12.2026 (« plus acide, moins garden center ») : le texte noir s'y lit à 14:1. */
const VERT_FLYER = "#a8e61d";
/** La marge d'un flyer : 4 % de sa largeur (--air, css/flyer.css). */
const AIR_FLYER = 0.04;
/** Tout le texte d'un flyer à une seule taille : au plus 7 % de la largeur utile (css/flyer.css). */
const TAILLE_FLYER_PART = 0.07 / (1 - 2 * AIR_FLYER);
const TAILLE_FLYER_MIN = 28;
/** L'interligne et l'interlettrage du texte d'un flyer (line-height: 1.05, --interlettre-capitales). */
const INTERLIGNE_FLYER = 1.05;
const INTERLETTRE = 0.02;

let polices: Promise<void> | null = null;

/** Charge Archivo (la police du site) pour le canevas. Une seule fois. */
export function chargerPolices(): Promise<void> {
  if (!polices) {
    const fichiers = [archivoLatin, archivoLatinExt];
    polices = Promise.all(
      fichiers.map(async (url, rang) => {
        const police = new FontFace("Archivo", `url("${url}") format("woff2")`, {
          weight: "100 900",
          stretch: "62% 125%",
          unicodeRange: rang === 0 ? "U+0000-00FF, U+0131, U+0152-0153, U+2000-206F, U+20AC" : "U+0100-02BA, U+1E00-1E9F",
        });
        document.fonts.add(await police.load());
      }),
    ).then(() => undefined);
  }
  return polices;
}

function chargerImage(url: string): Promise<HTMLImageElement> {
  return new Promise((reussite, echec) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => reussite(image);
    image.onerror = () => echec(new Error(`Image impossible à charger : ${url}`));
    image.src = url;
  });
}

/** Les images Sanity sont demandées à la bonne taille ; les autres telles quelles. */
function adresseImage(url: string): string {
  if (!url.startsWith("https://cdn.sanity.io/")) return url;
  const adresse = new URL(url);
  adresse.searchParams.set("w", "1620");
  adresse.searchParams.set("fit", "max");
  return adresse.toString();
}

function police(ctx: CanvasRenderingContext2D, graisse: number, taille: number, interlettre = 0): void {
  ctx.font = `${graisse} ${taille}px ${POLICE}`;
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${interlettre}px`;
}

/** Coupe un texte en lignes qui tiennent dans la largeur. null si un mot seul dépasse. */
function couper(ctx: CanvasRenderingContext2D, texte: string, largeur: number): string[] | null {
  const lignes: string[] = [];
  let ligne = "";
  for (const mot of texte.split(/\s+/).filter(Boolean)) {
    if (ctx.measureText(mot).width > largeur) return null;
    const essai = ligne ? `${ligne} ${mot}` : mot;
    if (ctx.measureText(essai).width <= largeur) {
      ligne = essai;
    } else {
      lignes.push(ligne);
      ligne = mot;
    }
  }
  if (ligne) lignes.push(ligne);
  return lignes;
}

/** La plus grande taille à laquelle le titre tient en « lignesMax » lignes. */
function ajusterTitre(ctx: CanvasRenderingContext2D, titre: string, largeur: number, tailleMax: number, lignesMax: number) {
  const tailleMin = 48;
  for (let taille = tailleMax; taille >= tailleMin; taille -= 4) {
    police(ctx, GRAS, taille, taille * 0.02);
    const lignes = couper(ctx, titre, largeur);
    if (lignes && lignes.length <= lignesMax) return { taille, lignes };
  }
  police(ctx, GRAS, tailleMin, tailleMin * 0.02);
  const lignes = couper(ctx, titre, largeur) ?? [titre];
  const gardees = lignes.slice(0, lignesMax).map((ligne) => tenir(ctx, ligne, largeur));
  if (lignes.length > lignesMax) gardees[lignesMax - 1] = tenir(ctx, `${gardees[lignesMax - 1]}…`, largeur);
  return { taille: tailleMin, lignes: gardees };
}

/** Raccourcit une ligne trop longue par des points de suspension. */
function tenir(ctx: CanvasRenderingContext2D, texte: string, largeur: number): string {
  if (ctx.measureText(texte).width <= largeur) return texte;
  let court = texte.replace(/…$/, "");
  while (court.length > 1 && ctx.measureText(`${court}…`).width > largeur) court = court.slice(0, -1);
  return `${court.trimEnd()}…`;
}

/** La ligne de tirets du programme de 2009, tapée en vrais caractères. */
function tirets(ctx: CanvasRenderingContext2D, largeur: number): string {
  let ligne = "-";
  while (ctx.measureText(`${ligne}-`).width <= largeur) ligne += "-";
  return ligne;
}

const capitales = (texte: string) => texte.toLocaleUpperCase("fr");

/** « 2026-12-24 » → « 24.12.26 », comme sur les flyers du site. */
export function dateFlyer(iso: string): string {
  const [annee = "", mois = "", jour = ""] = iso.split("-");
  return `${jour}.${mois}.${annee.slice(2)}`;
}

/** « 19:00 » → « 19H00 ». */
export const heureFlyer = (heure: string) => heure.replace(":", "H");

interface Zone {
  x: number;
  y: number;
  l: number;
  h: number;
}

/** L'image recadrée pour remplir la zone, centrée sur son point d'intérêt. */
function couvrir(ctx: CanvasRenderingContext2D, image: HTMLImageElement, zone: Zone, fx = 0.5, fy = 0.5): void {
  const echelle = Math.max(zone.l / image.naturalWidth, zone.h / image.naturalHeight);
  const l = zone.l / echelle;
  const h = zone.h / echelle;
  const sx = Math.min(Math.max(0, fx * image.naturalWidth - l / 2), image.naturalWidth - l);
  const sy = Math.min(Math.max(0, fy * image.naturalHeight - h / 2), image.naturalHeight - h);
  ctx.drawImage(image, sx, sy, l, h, zone.x, zone.y, zone.l, zone.h);
}

/** Noir et blanc, un peu contrasté : le « grayscale(1) contrast(1.1) » des flyers du site. */
function noirEtBlanc(ctx: CanvasRenderingContext2D, zone: Zone): void {
  const pixels = ctx.getImageData(zone.x, zone.y, zone.l, zone.h);
  const d = pixels.data;
  for (let i = 0; i < d.length; i += 4) {
    const gris = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    const valeur = (gris - 128) * 1.1 + 128;
    d[i] = valeur;
    d[i + 1] = valeur;
    d[i + 2] = valeur;
  }
  ctx.putImageData(pixels, zone.x, zone.y);
}

/** Une étiquette : un rectangle de couleur à angle droit, le texte en capitales grasses. Rend sa hauteur. */
function etiquette(
  ctx: CanvasRenderingContext2D,
  texte: string,
  couleurs: { fond: string; texte: string } | { cadre: string },
  x: number,
  y: number,
  largeurMax: number,
  taille: number,
): number {
  police(ctx, GRAS, taille, taille * 0.02);
  const remplissage = Math.round(taille * 0.55);
  const hauteur = Math.round(taille * 1.7);
  const libelle = tenir(ctx, capitales(texte), largeurMax - 2 * remplissage);
  const largeur = ctx.measureText(libelle).width + 2 * remplissage;
  if ("cadre" in couleurs) {
    ctx.strokeStyle = couleurs.cadre;
    ctx.lineWidth = TRAIT;
    ctx.strokeRect(x + TRAIT / 2, y + TRAIT / 2, largeur - TRAIT, hauteur - TRAIT);
    ctx.fillStyle = couleurs.cadre;
  } else {
    ctx.fillStyle = couleurs.fond;
    ctx.fillRect(x, y, largeur, hauteur);
    ctx.fillStyle = couleurs.texte;
  }
  ctx.fillText(libelle, x + remplissage, y + hauteur / 2 + taille * 0.36);
  return hauteur;
}

/** Le pied : le nom du lieu, puis le compte ou l'adresse. Rend sa hauteur. */
function pied(ctx: CanvasRenderingContext2D, texte: string, couleur: string, x: number, y: number, largeur: number): number {
  ctx.fillStyle = couleur;
  police(ctx, GRAS, 40, 0.8);
  ctx.fillText("MINIMUM", x - 2, y + 34);
  const largeurNom = ctx.measureText("MINIMUM").width;
  police(ctx, 560, 26, 1);
  ctx.textAlign = "right";
  ctx.fillText(tenir(ctx, capitales(texte), largeur - largeurNom - 40), x + largeur, y + 32);
  ctx.textAlign = "left";
  return 40;
}

/* ------------------------------ Flyer (musique) ------------------------------ */

/** Les lignes d'un flyer, déjà en capitales : sur l'aplat (le nom, qui et d'où, « @MINIMUM »),
    puis sur la photo (le jour, la date, la formule, les heures, le prix). Une ligne vide ne s'écrit pas. */
function lignesDuFlyer(visuel: Visuel): { aplat: string[]; photo: string[] } {
  const pleines = (lignes: Array<string | null | undefined>) =>
    lignes.filter((l): l is string => typeof l === "string" && l.trim() !== "").map((l) => capitales(l.trim()));
  const qui = visuel.blocs ? visuel.blocs.qui : ["@Minimum"];
  const aplat = pleines([visuel.titre, visuel.sousTitre, ...qui]);
  if (visuel.blocs) return { aplat, photo: pleines([...visuel.blocs.quand, visuel.blocs.entree]) };
  const { quand } = visuel;
  if (!quand) return { aplat, photo: [] };
  const heures = quand.heure ? (quand.fin ? `${heureFlyer(quand.heure)}–${heureFlyer(quand.fin)}` : heureFlyer(quand.heure)) : null;
  return { aplat, photo: pleines([dateFlyer(quand.date), heures]) };
}

/** La taille de tout le texte d'un flyer : 7 % de la largeur, ou moins pour que son plus long mot tienne
    (css/flyer.css, --taille-texte). */
function tailleDuFlyer(ctx: CanvasRenderingContext2D, lignes: string[], utile: number): number {
  police(ctx, GRAS, 100, 100 * INTERLETTRE);
  const mots = lignes.flatMap((ligne) => ligne.split(/\s+/)).filter(Boolean);
  const plusLong = Math.max(1, ...mots.map((mot) => ctx.measureText(mot).width));
  return Math.max(TAILLE_FLYER_MIN, Math.min(Math.round(utile * TAILLE_FLYER_PART), Math.floor((utile * 100) / plusLong)));
}

/** Sombre là où le texte se pose sur la photo ? Comme js/flyer-ton.js : la couleur dont le contraste
    reste le plus fort sur le dixième le moins favorable de la zone, pas en moyenne. Illisible : non (texte noir). */
function zoneSombre(ctx: CanvasRenderingContext2D, zone: Zone): boolean {
  const x = Math.max(0, Math.floor(zone.x));
  const y = Math.max(0, Math.floor(zone.y));
  const l = Math.min(ctx.canvas.width - x, Math.ceil(zone.l));
  const h = Math.min(ctx.canvas.height - y, Math.ceil(zone.h));
  if (l < 1 || h < 1) return false;
  let points: Uint8ClampedArray;
  try {
    points = ctx.getImageData(x, y, l, h).data;
  } catch {
    return false;
  }
  const lineaire = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const surNoir: number[] = [];
  const surBlanc: number[] = [];
  /* Un point sur seize suffit : la zone fait des centaines de milliers de points. */
  for (let i = 0; i < points.length; i += 64) {
    const lum = 0.2126 * lineaire(points[i]) + 0.7152 * lineaire(points[i + 1]) + 0.0722 * lineaire(points[i + 2]);
    surNoir.push((lum + 0.05) / 0.05);
    surBlanc.push(1.05 / (lum + 0.05));
  }
  const pires = (contrastes: number[]) => [...contrastes].sort((a, b) => a - b)[Math.floor(contrastes.length * 0.1)] ?? 0;
  return pires(surBlanc) > pires(surNoir);
}

/* Le flyer du site (js/flyer.js, css/flyer.css), revu le 12.12.2026 à la demande du client : « il faut que
   les caractères soient tous de la même taille sur les flyers et tous en majuscules », et « il ne faut pas
   que la couleur utilisée pour les flyers soit le rose, qui est une des trois couleurs du lieu : essaie avec
   le vert et des grands aplats de couleurs ». En haut, un aplat vert juste haut comme son texte (Eliott, le
   même jour : « trop épaisse, trop d'espace inutile ») : l'état s'il y en a un (« COMPLET », en noir), le
   nom, qui et d'où, « @MINIMUM ».
   Dessous, la photo jusqu'en bas, et le texte qui continue dessus, au même interligne : le jour, les heures,
   le prix, en noir, ou en blanc sur une photo sombre. Tout le texte à une seule taille, en capitales.
   Sans photo, l'aplat fait tout le visuel : le jour, les heures et le prix en bas. */
function dessinerFlyer(ctx: CanvasRenderingContext2D, visuel: Visuel, format: Format, image: HTMLImageElement | null): void {
  const { largeur, hauteur, haut, bas } = FORMATS[format];
  const air = Math.round(largeur * AIR_FLYER);
  const utile = largeur - 2 * air;
  const { aplat, photo } = lignesDuFlyer(visuel);
  const etat = visuel.etiquette ? capitales(visuel.etiquette.texte) : null;

  /* La taille : celle où le plus long mot tient ; plus petite si le texte ne tient pas dans le visuel,
     en laissant voir au moins un tiers de la photo. */
  let taille = tailleDuFlyer(ctx, [...(etat ? [etat] : []), ...aplat, ...photo], utile);
  let mesure = mettreEnLignes(ctx, taille, utile, etat, aplat, photo);
  for (;;) {
    const hauteurAplat = haut + air + mesure.aplat.length * mesure.interligne;
    const hauteurPhoto = hauteur - bas - hauteurAplat;
    const texteSurPhoto = mesure.photo.length * mesure.interligne + air;
    const tient = image ? hauteurPhoto >= Math.max(texteSurPhoto, (hauteur - haut - bas) / 3) : hauteurPhoto >= texteSurPhoto;
    if (tient || taille <= TAILLE_FLYER_MIN) break;
    taille -= 2;
    mesure = mettreEnLignes(ctx, taille, utile, etat, aplat, photo);
  }
  const { interligne } = mesure;
  const yPhoto = Math.round(haut + air + mesure.aplat.length * interligne);
  /* La ligne de base d'une ligne de texte, dans sa hauteur d'interligne (line-height: 1.05 d'Archivo). */
  const base = taille * 0.86;

  const fond = visuel.fond ?? VERT_FLYER;
  ctx.fillStyle = fond;
  ctx.fillRect(0, 0, largeur, hauteur);

  let encrePhoto = NOIR;
  let yInfos = hauteur - bas - air - mesure.photo.length * interligne;
  if (image && visuel.image) {
    const zone = { x: 0, y: yPhoto, l: largeur, h: hauteur - yPhoto };
    couvrir(ctx, image, zone, visuel.image.fx, visuel.image.fy);
    if (visuel.image.noirEtBlanc) noirEtBlanc(ctx, zone);
    yInfos = yPhoto;
    police(ctx, GRAS, taille, taille * INTERLETTRE);
    const largeurTexte = Math.max(0, ...mesure.photo.map((ligne) => ctx.measureText(ligne).width));
    const zoneTexte = { x: air, y: yPhoto, l: largeurTexte, h: mesure.photo.length * interligne };
    if (zoneSombre(ctx, zoneTexte)) encrePhoto = BLANC;
  }

  police(ctx, GRAS, taille, taille * INTERLETTRE);
  let y = haut + air;
  mesure.aplat.forEach((ligne, rang) => {
    if (rang < mesure.lignesEtat) {
      /* L'état, en noir sous le texte vert : il se voit d'abord, à la même taille que le reste. */
      const marge = Math.round(taille * 0.18);
      ctx.fillStyle = NOIR;
      ctx.fillRect(air - marge, y, ctx.measureText(ligne).width + 2 * marge, interligne);
      ctx.fillStyle = fond;
    } else {
      ctx.fillStyle = NOIR;
    }
    ctx.fillText(ligne, air, y + base);
    y += interligne;
  });

  ctx.fillStyle = encrePhoto;
  mesure.photo.forEach((ligne, rang) => ctx.fillText(ligne, air, yInfos + rang * interligne + base));
}

/** Le texte d'un flyer coupé en lignes à cette taille (jamais au milieu d'un mot). */
function mettreEnLignes(ctx: CanvasRenderingContext2D, taille: number, utile: number, etat: string | null, aplat: string[], photo: string[]) {
  police(ctx, GRAS, taille, taille * INTERLETTRE);
  const couperTout = (lignes: string[]) => lignes.flatMap((ligne) => couper(ctx, ligne, utile) ?? [tenir(ctx, ligne, utile)]);
  const lignesEtat = etat ? couperTout([etat]) : [];
  return {
    interligne: Math.round(taille * INTERLIGNE_FLYER),
    lignesEtat: lignesEtat.length,
    aplat: [...lignesEtat, ...couperTout(aplat)],
    photo: couperTout(photo),
  };
}

/* ------------------------------ Fiche (cinéma, événements) ------------------------------ */

function dessinerFiche(ctx: CanvasRenderingContext2D, visuel: Visuel, format: Format, image: HTMLImageElement | null): void {
  const { largeur, hauteur, haut, bas } = FORMATS[format];
  const marge = 64;
  const utile = largeur - 2 * marge;
  ctx.fillStyle = BLANC;
  ctx.fillRect(0, 0, largeur, hauteur);

  const sansImage = image === null;
  const titre = ajusterTitre(ctx, capitales(visuel.titre), utile, sansImage ? 170 : format === "carre" ? 92 : 112, sansImage ? 5 : 3);
  const interligne = Math.round(titre.taille * 0.96);
  police(ctx, 560, 40, 0.4);
  const sousTitre = visuel.sousTitre ? (couper(ctx, visuel.sousTitre, utile) ?? [visuel.sousTitre]).slice(0, 2) : [];
  const lignes = visuel.lignes.slice(0, 4);
  const hauteurEtiquette = visuel.etiquette ? Math.round(30 * 1.7) + 28 : 0;
  const hauteurTexte =
    hauteurEtiquette + titre.lignes.length * interligne + (sousTitre.length > 0 ? 18 + sousTitre.length * 50 : 0) + 22 + 30 + 22 + lignes.length * 52;
  const yPied = hauteur - bas - marge - 40;
  const yTrait = yPied - 22 - TRAIT;
  const yTexte = sansImage ? marge + haut : yTrait - 30 - hauteurTexte;

  if (image && visuel.image) {
    const zone = { x: marge, y: marge + haut, l: utile, h: Math.max(0, yTexte - 40 - marge - haut) };
    if (visuel.image.cadrage === "entier") {
      const echelle = Math.min(zone.l / image.naturalWidth, zone.h / image.naturalHeight);
      const l = Math.round(image.naturalWidth * echelle);
      const h = Math.round(image.naturalHeight * echelle);
      const y = zone.y + zone.h - h;
      const reperes = (visuel.reperes ?? []).slice(0, 6);
      const colonne = zone.l - l;
      /* Assez de place à droite : les repères en cases jointes d'un trait ; sinon l'affiche se centre. */
      const enCases = reperes.length > 0 && colonne >= 300;
      const x = enCases ? zone.x : zone.x + Math.round(colonne / 2);
      ctx.drawImage(image, x, y, l, h);
      ctx.strokeStyle = NOIR;
      ctx.fillStyle = NOIR;
      ctx.lineWidth = TRAIT;
      ctx.strokeRect(x + TRAIT / 2, y + TRAIT / 2, l - TRAIT, h - TRAIT);
      if (enCases) {
        const xCases = x + l - TRAIT;
        ctx.strokeRect(xCases + TRAIT / 2, y + TRAIT / 2, colonne, h - TRAIT);
        const hauteurCase = (h - TRAIT) / reperes.length;
        const dedans = colonne - 2 * 30;
        reperes.forEach((repere, rang) => {
          const haut = y + rang * hauteurCase;
          if (rang > 0) ctx.fillRect(xCases, Math.round(haut), colonne + TRAIT, TRAIT);
          const milieu = haut + TRAIT / 2 + hauteurCase / 2;
          police(ctx, 560, 24, 1.2);
          ctx.fillText(tenir(ctx, capitales(repere.nom), dedans), xCases + TRAIT + 26, milieu - 12);
          police(ctx, GRAS, 40, 0.4);
          ctx.fillText(tenir(ctx, capitales(repere.valeur), dedans), xCases + TRAIT + 24, milieu + 34);
        });
      }
    } else {
      const pleine = { x: 0, y: 0, l: largeur, h: Math.max(0, yTexte - 40) };
      couvrir(ctx, image, pleine, visuel.image.fx, visuel.image.fy);
      ctx.fillStyle = NOIR;
      ctx.fillRect(0, pleine.h, largeur, TRAIT);
    }
  }

  let y = yTexte;
  if (visuel.etiquette) {
    const { texte, teinte } = visuel.etiquette;
    y += etiquette(ctx, texte, teinte === "cadre" ? { cadre: NOIR } : COULEURS[teinte], marge, y, utile, 30) + 28;
  }
  police(ctx, GRAS, titre.taille, titre.taille * 0.02);
  ctx.fillStyle = NOIR;
  titre.lignes.forEach((ligne, i) => ctx.fillText(ligne, marge - titre.taille * 0.04, y + i * interligne + titre.taille * 0.8));
  y += titre.lignes.length * interligne;

  if (sousTitre.length > 0) {
    y += 18;
    police(ctx, 560, 40, 0.4);
    sousTitre.forEach((ligne, i) => ctx.fillText(tenir(ctx, ligne, utile), marge, y + i * 50 + 38));
    y += sousTitre.length * 50;
  }

  y += 22;
  police(ctx, 400, 34, 0);
  ctx.fillText(tirets(ctx, utile), marge, y + 24);
  y += 30 + 22;

  police(ctx, 700, 38, 0.6);
  for (const ligne of lignes) {
    ctx.fillText(tenir(ctx, capitales(ligne), utile), marge, y + 39);
    y += 52;
  }

  ctx.fillStyle = NOIR;
  ctx.fillRect(marge, yTrait, utile, TRAIT);
  pied(ctx, visuel.pied, NOIR, marge, yPied, utile);
}

/**
 * Dessine le visuel au format demandé. Le canevas prend la taille du format.
 * L'image manquante ou illisible n'empêche rien : le visuel devient typographique.
 */
export async function dessiner(canevas: HTMLCanvasElement, visuel: Visuel, format: Format): Promise<void> {
  const { largeur, hauteur } = FORMATS[format];
  await chargerPolices();
  let image: HTMLImageElement | null = null;
  if (visuel.image) {
    try {
      image = await chargerImage(adresseImage(visuel.image.url));
    } catch (erreur) {
      console.warn("Minimum : image du post indisponible, visuel typographique à la place.", erreur);
    }
  }
  canevas.width = largeur;
  canevas.height = hauteur;
  const ctx = canevas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Ce navigateur ne sait pas dessiner l'image.");
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  if (visuel.gabarit === "flyer") dessinerFlyer(ctx, visuel, format, image);
  else dessinerFiche(ctx, visuel, format, image);
}

/** Le canevas en fichier JPEG, prêt pour Instagram. */
export function versFichier(canevas: HTMLCanvasElement, nom: string): Promise<File> {
  return new Promise((reussite, echec) => {
    canevas.toBlob(
      (blob) => (blob ? reussite(new File([blob], `${nom}.jpg`, { type: "image/jpeg" })) : echec(new Error("Image impossible à enregistrer."))),
      "image/jpeg",
      0.95,
    );
  });
}
