/* Minimum : dessine un visuel Instagram dans un canevas.

   Deux gabarits, tous deux tirés du site (DIRECTION-ARTISTIQUE.md) :

   - « flyer », pour la musique (soirées, DJ, lives YouTube) : le flyer du site (js/flyer.js,
     css/flyer.css), à la forme du post (Eliott, 15.12.2026 : « Mets la version insta comme le
     flyers ») : la photo en haut, de toute la largeur, recadrée d'après Sanity ; dessous, la bande de
     couleur (« Couleur du flyer ») avec tout le texte en noir, en capitales, à une seule taille, le
     nom collé au bord de la photo ; le pied. Un état (« Annulé », « Complet », « À revoir ») en blanc,
     de bout en bout, sur le bas de la photo. Le portrait d'un artiste est en noir et blanc, l'affiche
     d'une soirée en couleur. Sans image : la bande fait tout le visuel. Du 10 au 15.12.2026, l'aplat
     de couleur était en haut et le texte continuait sur la photo.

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
  /** La largeur de l'image d'origine, en pixels : le recadrage et le point y sont mesurés. */
  largeur?: number;
  /** Le recadrage choisi dans Sanity (x, y, largeur, hauteur), en pixels de l'image d'origine. */
  cadre?: [number, number, number, number];
  /** Le point d'intérêt choisi dans Sanity, en pixels de l'image d'origine. */
  point?: [number, number];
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

/* Le flyer du site (js/flyer.js, js/flyer-forme.js, css/flyer.css), à la forme d'un post (Eliott, le
   15.12.2026 au soir : « Mets la version insta comme le flyers » ; le client venait d'écrire, devant
   l'ancien visuel, l'aplat en haut et le texte sur la photo : « ça c'est bizarre »). Les mêmes mesures
   que sur le site, en part de la largeur : */
/** La marge du texte (--air). */
const AIR_FLYER = 0.04;
/** La place d'une ligne : toute la largeur, moins une marge de chaque côté (le texte est collé à gauche). */
const PLACE_FLYER = 1 - 2 * AIR_FLYER;
/** L'interligne et l'interlettrage du texte (line-height: 1.05, --interlettre-capitales). */
const INTERLIGNE_FLYER = 1.05;
const INTERLETTRE = 0.02;
/** Le haut des capitales, depuis le haut de la ligne (--morsure), et leur ligne de base, en tailles du texte. */
const HAUT_DES_CAPITALES = 0.16;
const LIGNE_DE_BASE = 0.86;
/** Le texte, au plus de bout en bout ; un peu moins pour commencer (RESPIRATION). */
const TAILLE_MAX = 0.3;
const TAILLE_UNE_LIGNE = 0.07;
const TAILLE_MIN = 0.04;
const LIGNES_DU_NOM = 3;
const RESPIRATION = 0.83;
/** Ce qu'on laisse au bout d'une ligne qui doit tenir, en cadratins (JEU). */
const JEU = 0.05;
/** Le pied, sous la dernière ligne : celui du flyer de South Garden (PIED, « bloqué à 25mm »). */
const PIED_FLYER = 0.149;
/** Sur le site, le flyer est en 2:3 et sa photo en 4:3 : la bande fait 75 % de la largeur. */
const BANDE_DU_SITE = 1.5 - 0.75;
/** Sur un post moins haut que le flyer, la photo garde au moins cette part de la hauteur ; sinon, le
    texte rapetisse. */
const PART_DE_LA_PHOTO = 0.4;
/** Entre deux lignes, de la ligne de base au haut des capitales de la suivante (1,05 − 0,69). */
const ECART = INTERLIGNE_FLYER - (LIGNE_DE_BASE - HAUT_DES_CAPITALES);

/** La largeur d'un texte en capitales grasses, en cadratins, interlettrage compris. */
function cadratins(ctx: CanvasRenderingContext2D, texte: string): number {
  police(ctx, GRAS, 100, 100 * INTERLETTRE);
  return ctx.measureText(texte).width / 100;
}

/** Ces mots en lignes, au plus tant, la plus large étant la moins large possible (js/flyer-forme.js, enLignes). */
function enLignes(ctx: CanvasRenderingContext2D, mots: string[], nombre: number): string[] {
  const surUneLigne = mots.join(" ");
  let meilleures = [surUneLigne];
  if (nombre <= 1 || mots.length <= 1) return meilleures;
  let laPlusLarge = cadratins(ctx, surUneLigne);
  for (let i = 1; i < mots.length; i++) {
    const lignes = [mots.slice(0, i).join(" "), ...enLignes(ctx, mots.slice(i), nombre - 1)];
    const large = Math.max(...lignes.map((l) => cadratins(ctx, l)));
    if (large < laPlusLarge - 1e-9) {
      meilleures = lignes;
      laPlusLarge = large;
    }
  }
  return meilleures;
}

/** Le nom, de bout en bout : ses lignes (trois au plus) et la taille où la plus large prend toute la place,
    en part de la largeur (js/flyer-forme.js, leNom). */
function leNom(ctx: CanvasRenderingContext2D, nom: string): { lignes: string[]; taille: number } {
  const mots = nom.split(/\s+/).filter(Boolean);
  let choix: { lignes: string[]; taille: number } | null = null;
  for (let nombre = 1; nombre <= LIGNES_DU_NOM; nombre++) {
    const lignes = enLignes(ctx, mots, nombre);
    const taille = Math.min(TAILLE_MAX, PLACE_FLYER / (Math.max(...lignes.map((l) => cadratins(ctx, l))) + JEU));
    if (!choix || taille > choix.taille + 1e-9) choix = { lignes, taille };
    if (choix.taille >= TAILLE_UNE_LIGNE) break;
  }
  return choix ? { lignes: choix.lignes, taille: Math.max(TAILLE_MIN, choix.taille) } : { lignes: [nom], taille: TAILLE_UNE_LIGNE };
}

/** Les lignes d'un flyer, en capitales : le nom, puis, sur la bande, qui et d'où, « @MINIMUM », le jour,
    la formule, les heures, le prix. Une ligne vide ne s'écrit pas. */
function lignesDuFlyer(visuel: Visuel): { nom: string; bande: string[] } {
  const pleines = (lignes: Array<string | null | undefined>) =>
    lignes.filter((l): l is string => typeof l === "string" && l.trim() !== "").map((l) => capitales(l.trim()));
  const nom = capitales(visuel.titre.trim());
  if (visuel.blocs) return { nom, bande: pleines([visuel.sousTitre, ...visuel.blocs.qui, ...visuel.blocs.quand, visuel.blocs.entree]) };
  const { quand } = visuel;
  const heures = quand?.heure ? (quand.fin ? `${heureFlyer(quand.heure)}–${heureFlyer(quand.fin)}` : heureFlyer(quand.heure)) : null;
  return { nom, bande: pleines([visuel.sousTitre, "@Minimum", quand ? dateFlyer(quand.date) : null, heures]) };
}

interface TexteDuFlyer {
  /** La taille du texte, en pixels. */
  taille: number;
  /** Les lignes du nom, puis celles de la bande, repliées dans la place. */
  lignes: string[];
  /** De la photo au bas de la dernière ligne : le haut des capitales du nom touche la photo. */
  hauteur: number;
}

/** Le texte à cette taille (en part de la largeur), chaque ligne de la bande repliée entre deux mots. */
function texteA(ctx: CanvasRenderingContext2D, largeur: number, nom: string[], bande: string[], part: number): TexteDuFlyer {
  const taille = part * largeur;
  police(ctx, GRAS, taille, taille * INTERLETTRE);
  const place = PLACE_FLYER * largeur;
  const lignes = [...nom, ...bande.flatMap((ligne) => couper(ctx, ligne, place) ?? [tenir(ctx, ligne, place)])];
  return { taille, lignes, hauteur: (lignes.length * INTERLIGNE_FLYER - HAUT_DES_CAPITALES) * taille };
}

/** La plus grande taille (en part de la largeur, au dix-millième) entre TAILLE_MIN et ce plafond où le texte
    tient ; TAILLE_MIN s'il n'y tient jamais. */
function laPlusGrande(plafond: number, tient: (part: number) => boolean): number {
  let part = Math.max(TAILLE_MIN, plafond);
  for (const pas of [0.01, 0.001, 0.0001]) {
    while (part - pas >= TAILLE_MIN - 1e-9 && !tient(part)) part -= pas;
    if (!tient(part)) return TAILLE_MIN;
    while (part + pas <= plafond + 1e-9 && tient(part + pas)) part += pas;
  }
  return part;
}

/** Ce qu'on garde de la photo pour une case de cette forme (hauteur / largeur), en pixels de l'image
    chargée : comme js/flyer-forme.js (cadreDeLaPhoto), dans le recadrage choisi dans Sanity, centré sur
    le point d'intérêt ; sans point, le haut d'une photo plus haute que la case, le milieu d'une plus large. */
function cadrer(image: HTMLImageElement, visuel: ImageVisuel, rapport: number): Zone {
  const echelle = visuel.largeur && visuel.largeur > 0 ? image.naturalWidth / visuel.largeur : 1;
  const [cx, cy, cl, ch] = visuel.cadre ? visuel.cadre.map((v) => v * echelle) : [0, 0, image.naturalWidth, image.naturalHeight];
  const point = visuel.point ? { x: visuel.point[0] * echelle, y: visuel.point[1] * echelle } : null;
  const borne = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
  if (ch / cl > rapport) {
    const h = Math.min(ch, cl * rapport);
    const y = point ? borne(point.y - h / 2, cy, cy + ch - h) : cy;
    return { x: cx, y, l: cl, h };
  }
  const l = Math.min(cl, ch / rapport);
  const x = borne((point ? point.x : cx + cl / 2) - l / 2, cx, cx + cl - l);
  return { x, y: cy, l, h: ch };
}

/** Un mot de bout en bout du visuel (« ANNULÉ ») : sa taille, et où le poser pour que son encre aille du
    bord gauche au bord droit. */
function deBoutEnBout(ctx: CanvasRenderingContext2D, mot: string, largeur: number): { taille: number; x: number; hausse: number } {
  police(ctx, GRAS, 100, 100 * INTERLETTRE);
  const m = ctx.measureText(mot);
  const encre = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
  const taille = ((largeur * 100) / Math.max(1, encre)) * 0.999;
  return { taille, x: (m.actualBoundingBoxLeft * taille) / 100, hausse: (m.actualBoundingBoxAscent * taille) / 100 };
}

/* Le flyer du site, pour toutes les photos (le client, 15.12.2026 : « garder strictement le layout du flyer
   de South Garden pour tous les flyers suivants ») : la photo en haut, de toute la largeur, recadrée
   d'après le recadrage et le point d'intérêt de Sanity ; dessous, la bande de couleur avec tout le texte,
   en noir, en capitales, à une seule taille, le nom en premier, le haut de ses capitales collé au bord de
   la photo, le reste collé dessous, collé au bord gauche ; sous la dernière ligne, le pied.
   Le texte a la taille qu'il a sur le flyer du site : le post, moins haut que le flyer (2:3), prend sur la
   photo ; si elle passait sous 40 % de la hauteur (un carré), le texte rapetisse. Une story, plus haute,
   donne plus de photo, et un pied assez haut pour l'interface d'Instagram.
   L'état (« ANNULÉ », « COMPLET », « À REVOIR ») en blanc, de bout en bout, sur le bas de la photo, collé
   au-dessus du nom (le client, 15.12.2026 : « mets juste ANNULE en grand et en blanc sur le bas de l'image
   collé au dessus du texte BORAT LIVE SURPRISE : que ça prenne vraiment toute la largeur du flyer ») ;
   sans photo, en noir, en haut. Sans photo, la bande fait tout le visuel. */
function dessinerFlyer(ctx: CanvasRenderingContext2D, visuel: Visuel, format: Format, image: HTMLImageElement | null): void {
  const { largeur, hauteur, haut, bas } = FORMATS[format];
  const { nom, bande } = lignesDuFlyer(visuel);
  const lesLignesDuNom = leNom(ctx, nom);
  const etat = visuel.etiquette ? capitales(visuel.etiquette.texte) : null;
  const plusLong = Math.max(1, ...bande.flatMap((l) => l.split(/\s+/)).filter(Boolean).map((mot) => cadratins(ctx, mot)));
  const plafond = Math.min(lesLignesDuNom.taille, PLACE_FLYER / (plusLong + JEU));
  const texte = (part: number) => texteA(ctx, largeur, lesLignesDuNom.lignes, bande, part);
  const pied = Math.max(PIED_FLYER * largeur, bas);

  const fond = visuel.fond ?? VERT_FLYER;
  ctx.fillStyle = fond;
  ctx.fillRect(0, 0, largeur, hauteur);

  if (!image || !visuel.image) {
    /* Sans photo : le texte en haut, sous l'interface d'une story, l'état au-dessus. */
    const mot = etat ? deBoutEnBout(ctx, etat, largeur) : null;
    const part = laPlusGrande(Math.min(lesLignesDuNom.taille * RESPIRATION, plafond), (p) => {
      const t = texte(p);
      const dessus = mot ? mot.hausse + ECART * t.taille : 0;
      return haut + AIR_FLYER * largeur + dessus + t.hauteur + HAUT_DES_CAPITALES * t.taille + pied <= hauteur;
    });
    const t = texte(part);
    let y = haut + AIR_FLYER * largeur;
    if (mot) {
      y += mot.hausse;
      police(ctx, GRAS, mot.taille, mot.taille * INTERLETTRE);
      ctx.fillStyle = NOIR;
      ctx.fillText(etat as string, mot.x, y);
      y += ECART * t.taille;
    }
    ecrireLignes(ctx, t, y);
    return;
  }

  /* La taille du texte sur le flyer du site : la plus grande où il tient entre la photo en 4:3 et le pied. */
  const surLeSite = laPlusGrande(plafond, (p) => texte(p).hauteur + PIED_FLYER * largeur <= BANDE_DU_SITE * largeur + 1e-6);
  /* La même ici, tant que la photo garde sa part. */
  const photoMin = PART_DE_LA_PHOTO * hauteur;
  const part = laPlusGrande(surLeSite, (p) => hauteur - pied - texte(p).hauteur >= photoMin - 1e-6);
  const t = texte(part);
  const yBord = Math.round(hauteur - pied - t.hauteur);

  const zone = { x: 0, y: 0, l: largeur, h: yBord };
  const source = cadrer(image, visuel.image, zone.h / zone.l);
  ctx.drawImage(image, source.x, source.y, source.l, source.h, zone.x, zone.y, zone.l, zone.h);
  if (visuel.image.noirEtBlanc) noirEtBlanc(ctx, zone);

  if (etat) {
    const mot = deBoutEnBout(ctx, etat, largeur);
    police(ctx, GRAS, mot.taille, mot.taille * INTERLETTRE);
    ctx.fillStyle = BLANC;
    ctx.fillText(etat, mot.x, yBord - ECART * t.taille);
  }
  /* La ligne de base du nom : le haut de ses capitales sur le bord de la photo. */
  ecrireLignes(ctx, t, yBord + (LIGNE_DE_BASE - HAUT_DES_CAPITALES) * t.taille);
}

/** Les lignes du flyer, en noir, collées les unes aux autres et au bord gauche ; la première sur cette ligne
    de base. */
function ecrireLignes(ctx: CanvasRenderingContext2D, t: TexteDuFlyer, base: number): void {
  police(ctx, GRAS, t.taille, t.taille * INTERLETTRE);
  ctx.fillStyle = NOIR;
  t.lignes.forEach((ligne, rang) => {
    /* Le blanc à gauche de la première lettre : la ligne recule d'autant (approcheGauche sur le site). */
    const recul = ctx.measureText(ligne.charAt(0)).actualBoundingBoxLeft;
    ctx.fillText(ligne, recul, base + rang * INTERLIGNE_FLYER * t.taille);
  });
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
