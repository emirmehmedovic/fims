/**
 * Emir 2026-12-01: količina dodanog aditiva se upisuje u litrima (kao u Izjavi o aditivima).
 * Očekivano: dizel 0,000115 l, benzin 0,000264 l po litru goriva (npr. 30.000 l dizela ≈ 3,5 l).
 * Kad je gorivo aditivirano, količina je obavezna i veća od 0; znatno veća od očekivane se odbija
 * (npr. upisana količina goriva umjesto aditiva).
 */
export const ADDITIVE_LITERS_PER_LITER = { DIESEL: 0.000115, PETROL: 0.000264 } as const

export type FuelKind = keyof typeof ADDITIVE_LITERS_PER_LITER

export function fuelKind(productName: string | null | undefined): FuelKind | null {
  const p = (productName ?? '').toLowerCase()
  if (p.includes('dizel') || p.includes('diesel') || p.includes('ulsd') || p.startsWith('ed ') || p === 'ed' || p.includes('bas en 590'))
    return 'DIESEL'
  if (p.includes('benzin') || p.includes('bmb') || p.includes('bas en 228')) return 'PETROL'
  return null
}

/** „1,28“ / „1.28“ / 1.28 → 1.28; prazno → null; neispravno → NaN */
export function parseAdditiveLiters(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null
  if (typeof v === 'number') return Number.isFinite(v) ? v : Number.NaN
  const s = String(v).trim().replace(',', '.')
  if (!s) return null
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : Number.NaN
}

/** Očekivana količina aditiva u litrima (null kad vrsta goriva nije prepoznata). */
export function expectedAdditiveLiters(productName: string | null | undefined, fuelLiters: number) {
  const kind = fuelKind(productName)
  if (!kind || !(fuelLiters > 0)) return null
  return Math.round(fuelLiters * ADDITIVE_LITERS_PER_LITER[kind] * 100) / 100
}

/** Gornja granica: više od dvostruke očekivane količine + 1 l je „znatno veće“. */
export const maxAdditiveLiters = (expected: number) => Math.round((expected * 2 + 1) * 100) / 100

const fmt = (n: number) => n.toLocaleString('bs-BA', { maximumFractionDigits: 2 })

/**
 * Poruka greške za aditive aditiviranog goriva ili null kad je sve u redu.
 * `details`: izabrani aditivi sa upisanom količinom.
 */
export function additiveQuantityError(input: {
  isHigherQuality: boolean
  productName: string | null | undefined
  fuelLiters: number
  details: { name: string; quantity?: unknown }[]
}): string | null {
  if (!input.isHigherQuality) return null
  const expected = expectedAdditiveLiters(input.productName, input.fuelLiters)
  for (const d of input.details) {
    const q = parseAdditiveLiters(d.quantity)
    if (q === null || Number.isNaN(q) || q <= 0)
      return `Upišite količinu dodanog aditiva u litrima za ${d.name}${expected ? ` (za ${fmt(input.fuelLiters)} l goriva očekivano oko ${fmt(expected)} l)` : ' (npr. 1,28)'}.`
    if (expected !== null && q > maxAdditiveLiters(expected))
      return `Količina aditiva ${fmt(q)} l za ${d.name} se ne slaže sa količinom goriva: za ${fmt(input.fuelLiters)} l goriva očekivano je oko ${fmt(expected)} l. Upišite litre aditiva, ne goriva.`
  }
  return null
}
