/**
 * Principales villes du Cameroun (chef-lieux et agglomérations) — repli invité si l’API admin est inaccessible.
 * Coordonnées WGS84 pour rapprochement automatique (GPS / carte).
 */
export type CameroonCityReferential = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
};

export const CAMEROON_CITIES: readonly CameroonCityReferential[] = [
  { id: "yaounde", name: "Yaoundé", latitude: 3.8667, longitude: 11.5167 },
  { id: "douala", name: "Douala", latitude: 4.0511, longitude: 9.7679 },
  { id: "garoua", name: "Garoua", latitude: 9.3009, longitude: 13.3935 },
  { id: "bamenda", name: "Bamenda", latitude: 5.9631, longitude: 10.1591 },
  { id: "maroua", name: "Maroua", latitude: 10.5911, longitude: 14.3187 },
  { id: "bafoussam", name: "Bafoussam", latitude: 5.4778, longitude: 10.4176 },
  { id: "ngaoundere", name: "Ngaoundéré", latitude: 7.3167, longitude: 13.5833 },
  { id: "bertoua", name: "Bertoua", latitude: 4.5833, longitude: 14.0833 },
  { id: "ebolowa", name: "Ebolowa", latitude: 2.9333, longitude: 11.1500 },
  { id: "buea", name: "Buéa", latitude: 4.1560, longitude: 9.2425 },
  { id: "kumba", name: "Kumba", latitude: 4.6333, longitude: 9.4500 },
  { id: "limbe", name: "Limbe", latitude: 4.0167, longitude: 9.2167 },
  { id: "kribi", name: "Kribi", latitude: 2.9500, longitude: 9.9167 },
  { id: "edea", name: "Edéa", latitude: 3.8000, longitude: 10.1333 },
  { id: "loum", name: "Loum", latitude: 4.7167, longitude: 9.7333 },
  { id: "mbanga", name: "Mbanga", latitude: 4.5041, longitude: 9.5674 },
  { id: "nkongsamba", name: "Nkongsamba", latitude: 4.9500, longitude: 9.9333 },
  { id: "dschang", name: "Dschang", latitude: 5.4500, longitude: 10.0667 },
  { id: "foumban", name: "Foumban", latitude: 5.7269, longitude: 10.8982 },
  { id: "mbouda", name: "Mbouda", latitude: 5.6167, longitude: 10.2500 },
  { id: "kumbo", name: "Kumbo", latitude: 6.2000, longitude: 10.6500 },
  { id: "wum", name: "Wum", latitude: 6.3833, longitude: 10.0667 },
  { id: "bali", name: "Bali", latitude: 5.8667, longitude: 10.0333 },
  { id: "bafia", name: "Bafia", latitude: 4.7500, longitude: 11.2333 },
  { id: "obala", name: "Obala", latitude: 4.1667, longitude: 11.5333 },
  { id: "mfou", name: "Mfou", latitude: 3.9500, longitude: 11.9333 },
  { id: "mbalmayo", name: "Mbalmayo", latitude: 3.5167, longitude: 11.5000 },
  { id: "eseka", name: "Eseka", latitude: 3.6500, longitude: 10.7667 },
  { id: "sangmelima", name: "Sangmélima", latitude: 2.9333, longitude: 11.9833 },
  { id: "ambam", name: "Ambam", latitude: 2.3833, longitude: 11.2667 },
  { id: "batouri", name: "Batouri", latitude: 4.4333, longitude: 14.3667 },
  { id: "abong-mbang", name: "Abong-Mbang", latitude: 3.9833, longitude: 13.1833 },
  { id: "yokadouma", name: "Yokadouma", latitude: 3.5167, longitude: 15.0500 },
  { id: "meiganga", name: "Meiganga", latitude: 6.5167, longitude: 14.4500 },
  { id: "tibati", name: "Tibati", latitude: 6.4667, longitude: 12.6333 },
  { id: "mora", name: "Mora", latitude: 11.0461, longitude: 14.1401 },
  { id: "kousseri", name: "Kousseri", latitude: 12.0789, longitude: 15.0308 },
  { id: "mokolo", name: "Mokolo", latitude: 10.7400, longitude: 13.8000 },
  { id: "yagoua", name: "Yagoua", latitude: 10.3400, longitude: 15.2400 },
  { id: "kaele", name: "Kaélé", latitude: 10.1100, longitude: 14.4500 },
  { id: "poli", name: "Poli", latitude: 8.4833, longitude: 13.2000 },
  { id: "tiko", name: "Tiko", latitude: 4.0750, longitude: 9.3600 },
  { id: "mamfe", name: "Mamfe", latitude: 5.7500, longitude: 9.3167 },
  { id: "fundong", name: "Fundong", latitude: 6.2500, longitude: 10.1167 },
  { id: "banyo", name: "Banyo", latitude: 6.7500, longitude: 11.8167 },
  { id: "mbandjock", name: "Mbandjock", latitude: 4.2667, longitude: 11.9000 },
  { id: "nanga-eboko", name: "Nanga Eboko", latitude: 4.6833, longitude: 12.3667 },
  { id: "bangangte", name: "Bangangté", latitude: 5.1406, longitude: 10.5248 },
  { id: "figuil", name: "Figuil", latitude: 9.8100, longitude: 14.0400 },
  { id: "tchollire", name: "Tcholliré", latitude: 8.4000, longitude: 14.1667 },
  { id: "guidiguis", name: "Guidiguis", latitude: 10.3500, longitude: 14.2200 },
  { id: "ntui", name: "Ntui", latitude: 4.4667, longitude: 11.6167 },
  { id: "monatele", name: "Monatélé", latitude: 4.2667, longitude: 11.4500 },
  { id: "akonolinga", name: "Akonolinga", latitude: 3.7667, longitude: 12.2333 },
  { id: "campo", name: "Campo", latitude: 2.3700, longitude: 9.8230 },
] as const;