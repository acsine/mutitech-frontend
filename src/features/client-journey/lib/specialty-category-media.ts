import { PILOT_SPECIALTIES } from "@/lib/referential/pilot-specialties";

type SpecialtyId = (typeof PILOT_SPECIALTIES)[number]["id"];

type CategoryCopyKey =
  | "categoryAltElectricite"
  | "categoryAltPlomberie"
  | "categoryAltFroidClim"
  | "categoryAltElectromenager"
  | "categoryAltInformatique"
  | "categoryAltTelephonie"
  | "categoryAltMecanique"
  | "categoryDescElectricite"
  | "categoryDescPlomberie"
  | "categoryDescFroidClim"
  | "categoryDescElectromenager"
  | "categoryDescInformatique"
  | "categoryDescTelephonie"
  | "categoryDescMecanique";

type CategoryMedia = {
  src: string;
  altKey: Extract<
    CategoryCopyKey,
    | "categoryAltElectricite"
    | "categoryAltPlomberie"
    | "categoryAltFroidClim"
    | "categoryAltElectromenager"
    | "categoryAltInformatique"
    | "categoryAltTelephonie"
    | "categoryAltMecanique"
  >;
  descKey: Extract<
    CategoryCopyKey,
    | "categoryDescElectricite"
    | "categoryDescPlomberie"
    | "categoryDescFroidClim"
    | "categoryDescElectromenager"
    | "categoryDescInformatique"
    | "categoryDescTelephonie"
    | "categoryDescMecanique"
  >;
  /** Mise en avant visuelle (carte plus large sur grand écran). */
  featured: boolean;
};

/** Visuels par catégorie — fichiers sous /public/landing/categories. */
export const SPECIALTY_CATEGORY_MEDIA: Record<SpecialtyId, CategoryMedia> = {
  electricite: {
    src: "/landing/categories/electricite.png",
    altKey: "categoryAltElectricite",
    descKey: "categoryDescElectricite",
    featured: true,
  },
  plomberie: {
    src: "/landing/categories/plomberie.jpg",
    altKey: "categoryAltPlomberie",
    descKey: "categoryDescPlomberie",
    featured: true,
  },
  "froid-clim": {
    src: "/landing/categories/froid-clim.jpg",
    altKey: "categoryAltFroidClim",
    descKey: "categoryDescFroidClim",
    featured: false,
  },
  electromenager: {
    src: "/landing/categories/electromenager.png",
    altKey: "categoryAltElectromenager",
    descKey: "categoryDescElectromenager",
    featured: false,
  },
  informatique: {
    src: "/landing/categories/informatique.jpg",
    altKey: "categoryAltInformatique",
    descKey: "categoryDescInformatique",
    featured: false,
  },
  telephonie: {
    src: "/landing/categories/telephonie.jpg",
    altKey: "categoryAltTelephonie",
    descKey: "categoryDescTelephonie",
    featured: false,
  },
  mecanique: {
    src: "/landing/categories/mecanique.png",
    altKey: "categoryAltMecanique",
    descKey: "categoryDescMecanique",
    featured: false,
  },
};
