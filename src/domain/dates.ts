const pad = (n: number) => String(n).padStart(2, '0')

/** Date locale → YYYY-MM-DD. */
export const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const format = (dateKey: string, options: Intl.DateTimeFormatOptions) =>
  capitalize(new Intl.DateTimeFormat('fr-FR', options).format(new Date(`${dateKey}T00:00:00`)))

export const formatDate = (dateKey: string) =>
  format(dateKey, { weekday: 'short', day: 'numeric', month: 'short' })

export const monthLabel = (dateKey: string) => format(dateKey, { month: 'long', year: 'numeric' })
