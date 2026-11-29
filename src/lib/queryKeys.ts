/**
 * Claves centralizadas de TanStack Query.
 * Siempre usa estas funciones para no duplicar strings por el codigo.
 */
export const queryKeys = {
  site: ['site'] as const,

  theme: ['theme'] as const,

  home: ['home'] as const,

  news: {
    all: ['news'] as const,
    index: () => [...queryKeys.news.all, 'index'] as const,
    detail: (slug: string) => [...queryKeys.news.all, 'detail', slug] as const,
  },

  calendar: {
    all: ['calendar'] as const,
    index: () => [...queryKeys.calendar.all, 'index'] as const,
  },

  life: {
    all: ['life'] as const,
    sacramentos: () => [...queryKeys.life.all, 'sacramentos'] as const,
    grupos: () => [...queryKeys.life.all, 'grupos'] as const,
    formacion: () => [...queryKeys.life.all, 'formacion'] as const,
    galeria: () => [...queryKeys.life.all, 'galeria'] as const,
    apoyo: () => [...queryKeys.life.all, 'apoyo'] as const,
  },
} as const
