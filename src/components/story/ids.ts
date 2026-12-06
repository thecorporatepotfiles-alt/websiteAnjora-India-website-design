/** Stable in-page ids for the story sections (approach stages, brand values). */

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** `#stage-discover`, `#stage-strategise` … on /our-approach/. */
export const stageId = (title: string) => `stage-${slug(title)}`;

/** `#value-atmabal`, `#value-ram-bhakti` … in the philosophy section. */
export const valueId = (name: string) => `value-${slug(name)}`;
