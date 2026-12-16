import { CITY_IDS, type City } from '../../sim/cities'

export type Destination = Exclude<City, 'original'>
export const destinations = CITY_IDS.filter((id) => id !== 'original')
export const flags = { bishkek: '/flags/kg.svg', astana: '/flags/kz.svg', cologne: '/flags/de.svg' } as const
const key = 'toot-together:city'
export function preferredCity(): Destination {
  try {
    const value = localStorage.getItem(key)
    return destinations.find((id) => id === value) ?? 'bishkek'
  } catch {
    return 'bishkek'
  }
}
export function rememberCity(id: Destination) {
  try {
    localStorage.setItem(key, id)
  } catch {
    /* Storage can be disabled in private browsing. */
  }
}
