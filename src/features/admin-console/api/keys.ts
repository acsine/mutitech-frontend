export type UserListFilters = {
  page: number;
  limit: number;
  role?: string;
  status?: string;
  search?: string;
};

export type CandidatureListFilters = {
  status?: string;
  city_id?: string;
  specialty_id?: string;
};

export type ServiceRequestListFilters = {
  status?: string;
};

export const adminKeys = {
  all: ["admin"] as const,
  candidatures: (filters: CandidatureListFilters) =>
    [...adminKeys.all, "candidatures", filters] as const,
  candidatureDetail: (userId: string) =>
    [...adminKeys.all, "candidature", userId] as const,
  users: (filters: UserListFilters) => [...adminKeys.all, "users", filters] as const,
  userDetail: (userId: string) => [...adminKeys.all, "user", userId] as const,
  disputes: (status?: string) => [...adminKeys.all, "disputes", status ?? ""] as const,
  moderation: () => [...adminKeys.all, "moderation"] as const,
  requests: (filters: ServiceRequestListFilters) =>
    [...adminKeys.all, "requests", filters] as const,
  requestDetail: (id: string) => [...adminKeys.all, "request", id] as const,
  audit: () => [...adminKeys.all, "audit"] as const,
  kpi: () => [...adminKeys.all, "kpi"] as const,
  specialties: () => [...adminKeys.all, "specialties"] as const,
  cities: () => [...adminKeys.all, "cities"] as const,
  districts: (cityId: string) => [...adminKeys.all, "districts", cityId] as const,
  setting: (key: string) => [...adminKeys.all, "setting", key] as const,
  settingsCatalog: () => [...adminKeys.all, "settings-catalog"] as const,
  signedUrl: (fileId: string) => [...adminKeys.all, "signed-url", fileId] as const,
  fileContent: (fileId: string) => [...adminKeys.all, "file-content", fileId] as const,
};
