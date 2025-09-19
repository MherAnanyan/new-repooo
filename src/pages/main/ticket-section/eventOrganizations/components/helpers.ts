function flatToNested(input: Record<string, string>) {
  const result: Record<string, { name: string }> = {};
  for (const key in input) {
    result[key] = { name: input[key] };
  }
  return result;
}

// Nested → Flat
function nestedToFlat(input: Record<string, { name: string }> | null) {
  const result: Record<string, string> = {};
  for (const key in input) {
    result[key] = input[key]?.name || "N/A";
  }
  return result;
}

const formatAmount = (numberString) => {
  const cleanedString = String(numberString).replace(/[,\s]/g, "");

  if (cleanedString === "") {
    return numberString;
  }

  const number = parseFloat(cleanedString);

  return number.toLocaleString();
};

export { flatToNested, nestedToFlat, formatAmount };
