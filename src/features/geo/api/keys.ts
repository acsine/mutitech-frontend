export const geoKeys = {
  all: ["geo"] as const,
  cities: (search: string | undefined, limit: number) =>
    [...geoKeys.all, "cities", { search: search ?? "", limit }] as const,
  citiesAdmin: (search: string | undefined, limit: number) =>
    [...geoKeys.all, "cities-admin", { search: search ?? "", limit }] as const,
};