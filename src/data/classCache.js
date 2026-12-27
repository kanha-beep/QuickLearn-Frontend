import { api } from "../../api.js";
import { getCachedRequest, invalidateCachedRequest } from "./requestCache.js";

// One shared request prevents the app warm-up and the home page from fetching
// the same public data twice.
export const getClasses = () =>
  getCachedRequest("classes", () => api.get("/api/class")).then(
    (response) => response?.data?.getAllClasses || [],
  );

export const prefetchClasses = () => getClasses().catch(() => undefined);

export const invalidateClasses = () => {
  invalidateCachedRequest("classes");
};

export const getSubjectsForClass = async (classId) => {
  if (!classId) return [];
  const response = await getCachedRequest(`subjects:${classId}`, () =>
    api.get(`/api/subjects?classId=${classId}`),
  );
  return response?.data?.subjects || [];
};

export const prefetchSubjects = (classId) =>
  getSubjectsForClass(classId).catch(() => []);

export const prefetchChapters = (subjectId) => {
  if (!subjectId) return Promise.resolve();
  return getCachedRequest(`chapters:${subjectId}`, () =>
    api.get(`/api/subjects/${subjectId}/chapters`),
  ).catch(() => undefined);
};
