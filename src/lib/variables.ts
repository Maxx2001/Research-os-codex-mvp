export function detectVariables(body: string): string[] {
  const matches = body.match(/\{\{(.*?)\}\}/g) || [];
  const vars = matches.map((m) => m.replace(/\{\{|\}\}/g, "").trim());
  return Array.from(new Set(vars)).filter(Boolean);
}
