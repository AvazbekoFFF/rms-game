export const CITY_IDS = ['original', 'bishkek', 'astana', 'cologne'] as const
export type City = (typeof CITY_IDS)[number]
export function cityOrDefault(value: unknown): City {
  return CITY_IDS.find((id) => id === value) ?? 'original'
}
