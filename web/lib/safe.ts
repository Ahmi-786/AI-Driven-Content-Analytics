/* Defensive coercion for agent (LLM) result fields.
   Gemini output shape varies — a field the UI expects as an array can arrive as
   an object or a string. These helpers keep result rendering from crashing. */

/** Coerce any value to an array; non-arrays become an empty array. */
export function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

/** Coerce any value to a string array (stringifying non-string entries). */
export function asStringList(value: unknown): string[] {
  return asArray(value).map((it) => (typeof it === "string" ? it : JSON.stringify(it)));
}
