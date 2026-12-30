// Keep the canonical text and bibliography intact for validation and saved games.
export function displayExplanation(text = "") {
  return text.replace(
    /^(?:TDV['’]ye göre |According to (?:the )?TDV[^,]*, )([\p{L}])/u,
    (_, first: string) => first.toUpperCase(),
  );
}
