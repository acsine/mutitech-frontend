import { CAMEROON_CITIES } from "@/lib/referential/cameroon-cities";

/**
 * Quartiers par ville (repli client) — clés alignées sur `CAMEROON_CITIES.id`.
 * Villes sans liste détaillée : quartiers génériques pour ne pas bloquer l’inscription.
 */
const KNOWN_DISTRICTS: Record<string, readonly string[]> = {
  douala: [
    "Akwa",
    "Bonanjo",
    "Bonapriso",
    "Bonabéri",
    "Deido",
    "Bépanda",
    "Kotto",
    "Logbaba",
    "Logpom",
    "Makepe",
    "Ndokotti",
    "Pk8",
    "Pk10",
    "Pk12",
    "Ndogpassi",
  ],
  yaounde: [
    "Bastos",
    "Centre-ville",
    "Etoa-Meki",
    "Essos",
    "Mvog-Ada",
    "Mvog-Betsi",
    "Mvan",
    "Nkolbisson",
    "Nkolmesseng",
    "Ngousso",
    "Odza",
    "Omnisports",
    "Melen",
    "Ekounou",
    "Nlongkak",
  ],
  bamenda: [
    "Commercial Avenue",
    "City Chemist",
    "Bambili",
    "Nkwen",
    "Mile 2",
    "Ntarikon",
    "Mbatu",
    "Foncha Street",
    "Chariot",
  ],
  bafoussam: [
    "Tamdja",
    "Kamkop",
    "Famla",
    "Djeleng",
    "Toungang",
    "Toungou",
    "Banengo",
  ],
  garoua: ["Centre-ville", "Plateau", "Doualaré", "Zongo", "Demsa"],
  maroua: ["Doualaré", "Domayo", "Pito", "Zongo", "Centre-ville"],
  limbe: ["Down Beach", "Mile One", "Centenary", "New Town", "Cassava Farms"],
  buea: ["Molyko", "Great Soppo", "Small Soppo", "Bonduma", "Bova"],
  kribi: ["Centre-ville", "Londji", "Ebounja", "Grand Batanga"],
  ngaoundere: [
    // Commune d’arrondissement de Ngaoundéré 1er
    "Quartier administratif",
    "Mbideng",
    "Camp fonctionnaire",
    "Ndelbe I",
    "Ndelbe II",
    "Ndelbe III",
    "Bali",
    "Boumdjere",
    "Mission catholique",
    "Gambara II",
    "Mayo-Djarandi",
    "Burkina",
    "Bamyanga I",
    "Bamyanga II-A",
    "Bamyanga II-B",
    "Bamyanga III",
    "Bamyanga - Hamadjangui",
    "Bamyanga - Pana",
    "Marza I",
    "Marza II",
    "Ngaoundang",
    "Sioute Bonjong",
    "Laïga",
    "Wakwa",
    "Quartier Lissey",
    "Mamra",
    "Haut-plateau",
    "Kantalang",
    "Beka-Hossere",
    "Mbikala-Hossere",
  ].concat([
    // Commune d’arrondissement de Ngaoundéré 2e + villages limitrophes
    "Abattoir",
    "Aéroport",
    "Aoudi",
    "Baladji I",
    "Baladji II",
    "Choa",
    "Cifan",
    "Damari",
    "Dang",
    "Gada Mabanga",
    "Gada Mabanga-Djalingo",
    "Haoussa",
    "Habana",
    "Joli Soir",
    "Kormari",
    "Lamidat",
    "Mabanga",
    "Madagascar",
    "Maloumri",
    "Mbibar",
    "Nord-Cifan",
    "Sabongari I",
    "Sabongari II",
    "Sabongari III",
    "Tongo I",
    "Tongo Falingo",
    "Tongo Galdima",
    "Tongo Pastoral",
    "Tongo Seret",
    "Troua Malla",
    "Yarbang",
    "Biskewal",
    "Darang",
    "Madem",
    "Margueleng",
    "Massola",
    "Mayo Danel",
    "Mbalang Djalingo",
    "Ngaouhora I",
    "Ngaouhora II",
    "Ngaoussay",
    "Repyanga",
    "Selbe Darang",
    "Vela-Mbai",
    "Yoko Wouro",
    "Youkou Mayo-Dana",
  ]),
  edea: ["Centre-ville", "Ngoya", "Nyaphong"],
  kumba: ["Fiango", "Mile 1", "Three Corners", "Mile 2"],
  tiko: ["Hardshell", "Mutengene", "Likomba", "Mile 2"],
} as const;

const GENERIC_DISTRICTS = [
  "Centre-ville",
  "Quartier administratif",
  "Quartier résidentiel",
  "Zone périphérique",
  "Autre quartier",
] as const;

export function normalizeCityName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .trim();
}

/**
 * Ramène un identifiant API (UUID) ou un libellé vers le slug du référentiel national.
 */
export function resolveCameroonCitySlug(
  cityIdOrName: string,
  cityNameHint?: string,
): string {
  const id = cityIdOrName.trim();
  if (id && KNOWN_DISTRICTS[id]) {
    return id;
  }
  const bySlug = CAMEROON_CITIES.find((c) => c.id === id);
  if (bySlug) {
    return bySlug.id;
  }

  const hints = [cityNameHint, id].filter((v): v is string => Boolean(v?.trim()));
  for (const raw of hints) {
    const norm = normalizeCityName(raw);
    const exact = CAMEROON_CITIES.find((c) => normalizeCityName(c.name) === norm);
    if (exact) {
      return exact.id;
    }
    const partial = CAMEROON_CITIES.find((c) => {
      const cityNorm = normalizeCityName(c.name);
      return norm.includes(cityNorm) || cityNorm.includes(norm);
    });
    if (partial) {
      return partial.id;
    }
  }
  return id;
}

/** Quartiers affichables pour une ville du référentiel national. */
export function districtsForCityId(
  cityId: string,
  cityNameHint?: string,
): readonly string[] {
  const slug = resolveCameroonCitySlug(cityId, cityNameHint);
  const known = KNOWN_DISTRICTS[slug];
  if (known && known.length > 0) {
    return [...known].sort((a, b) => a.localeCompare(b, "fr"));
  }
  return GENERIC_DISTRICTS;
}