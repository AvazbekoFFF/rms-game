import { type ComponentType, lazy } from 'react'
import type { City } from '../../../sim/cities'
import type { BakedCourse } from '../../../sim/track'
import { THEMES, type Theme } from '../themes'

export const cities: Record<Exclude<City, 'original'>, { theme: Theme; Scene: ComponentType<{ course: BakedCourse }> }> = {
  bishkek: {
    Scene: lazy(() => import('./Bishkek').then((m) => ({ default: m.Bishkek }))),
    theme: {
      ...THEMES.meadow,
      skyHorizon: '#a4deff',
      skyTop: '#358eed',
      fog: [35, 155],
      sun: ['#fff1cf', 1.95],
      bank: { ...THEMES.meadow.bank, wall: '#d9b999', cliff: '#aba694', cliffDark: '#868580' },
    },
  },

  astana: {
    Scene: lazy(() => import('./Astana')),
    theme: {
      ...THEMES.meadow,
      skyTop: '#854b95',
      skyHorizon: '#ffbb65',
      fog: [29, 145],
      hemi: ['#ffe0c3', '#e9aea3', 1.72],
      sun: ['#ffcf85', 2.1],
      water: { ...THEMES.meadow.water, deep: '#2568b5', light: '#69cbea', foam: '#ffefcb' },
      bank: { ...THEMES.meadow.bank, shelf: '#98cf60', rail: '#f6e6bf', wall: '#ebae78', cliff: '#c98b69', cliffDark: '#a46859' },
    },
  },
  cologne: {
    Scene: lazy(() => import('./Cologne')),
    theme: {
      ...THEMES.meadow,
      skyTop: '#594e97',
      skyHorizon: '#eda4a6',
      fog: [36, 153],
      hemi: ['#eedfff', '#d7b4cb', 1.48],
      sun: ['#ffbc79', 1.85],
      water: { ...THEMES.meadow.water, deep: '#243f81', light: '#457eb4', foam: '#eadfff' },
      bank: { ...THEMES.meadow.bank, shelf: '#c1ac9b', rail: '#779690', wall: '#94796d', cliff: '#927974', cliffDark: '#665866' },
    },
  },
}
