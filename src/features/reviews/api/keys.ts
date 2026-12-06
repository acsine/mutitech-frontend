export const reviewKeys = {
  all: ["reviews"] as const,
  technician: (userId: string) => [...reviewKeys.all, "technician", userId] as const,
  mission: (missionId: string) => [...reviewKeys.all, "mission", missionId] as const,
};
