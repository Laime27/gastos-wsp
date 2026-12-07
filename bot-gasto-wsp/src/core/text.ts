export const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

export const capitalize = (value: string) => {
  const clean = value.trim().replace(/\s+/g, " ");
  return clean.charAt(0).toUpperCase() + clean.slice(1);
};

const MIN_PARTIAL_LENGTH = 3;

const singular = (value: string) => value.replace(/(es|s)$/, "");

export const findByName = <T extends { name: string }>(items: T[], name: string) => {
  const query = normalize(name);
  if (!query) return undefined;

  const exact = items.find((item) => normalize(item.name) === query);
  if (exact) return exact;

  const sameRoot = items.find((item) => singular(normalize(item.name)) === singular(query));
  if (sameRoot) return sameRoot;

  if (query.length < MIN_PARTIAL_LENGTH) return undefined;
  return items.find((item) => {
    const candidate = normalize(item.name);
    if (candidate.length < MIN_PARTIAL_LENGTH) return false;
    return candidate.split(" ").includes(query) || query.split(" ").includes(candidate);
  });
};
