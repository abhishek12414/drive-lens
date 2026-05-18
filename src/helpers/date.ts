export const formatDate = (
  value: string | null | undefined,
  emptyValue = "—",
) => {
  if (!value) return emptyValue;

  const d = new Date(value);

  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};
