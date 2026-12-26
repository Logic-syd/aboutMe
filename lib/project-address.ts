// The public product name changed. Keep existing chapter IDs and saved
// #wordweave links intact while sharing the current name.
export const projectKey = (slug: string) => slug === 'wordweave' ? 'weavie' : slug;
export const projectPath = (slug: string) => `/projects/view/${projectKey(slug)}`;
