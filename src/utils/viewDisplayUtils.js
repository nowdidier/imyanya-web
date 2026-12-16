export const formatPublicViewCount = (
  count,
  { singular = "view", plural = "views" } = {}
) => {
  if (count === null || count === undefined || count === "") return null;
  const numeric = Number(count);
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  const rounded = Math.floor(numeric);
  if (rounded <= 0) return null;
  return `${rounded} ${rounded === 1 ? singular : plural}`;
};
