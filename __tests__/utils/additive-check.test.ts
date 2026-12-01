import { additiveQuantityError, expectedAdditiveLiters, parseAdditiveLiters } from '@/lib/fuel-entries/additive-check'

describe('Količina dodanog aditiva (l)', () => {
  const base = { isHigherQuality: true, productName: 'Eurodizel BAS EN 590', fuelLiters: 11139 }

  it('očekivano po formuli: dizel 0,000115, benzin 0,000264 l po litru', () => {
    expect(expectedAdditiveLiters('Eurodizel', 11139)).toBe(1.28)
    expect(expectedAdditiveLiters('Eurodizel', 30000)).toBe(3.45)
    expect(expectedAdditiveLiters('BMB 95', 10000)).toBe(2.64)
    expect(expectedAdditiveLiters('LPG', 10000)).toBeNull()
  })

  it('ispravna količina prolazi (izjava 7434/26: 11.139 l → 1,28 l)', () => {
    expect(additiveQuantityError({ ...base, details: [{ name: 'HiTEC 46014', quantity: 1.28 }] })).toBeNull()
    expect(additiveQuantityError({ ...base, details: [{ name: 'HiTEC 46014', quantity: '1,28' }] })).toBeNull()
  })

  it('aditivirano bez količine ili sa 0 se odbija', () => {
    expect(additiveQuantityError({ ...base, details: [{ name: 'HiTEC 46014', quantity: null }] })).toMatch(/Upišite količinu/)
    expect(additiveQuantityError({ ...base, details: [{ name: 'HiTEC 46014', quantity: '0' }] })).toMatch(/Upišite količinu/)
  })

  it('znatno veća količina (npr. količina goriva) se odbija', () => {
    expect(additiveQuantityError({ ...base, fuelLiters: 31000, details: [{ name: 'HiTEC 46014', quantity: 31000 }] })).toMatch(/ne slaže/)
    expect(additiveQuantityError({ ...base, fuelLiters: 30000, details: [{ name: 'HiTEC 46014', quantity: 10 }] })).toMatch(/ne slaže/)
    expect(additiveQuantityError({ ...base, fuelLiters: 30000, details: [{ name: 'HiTEC 46014', quantity: 4 }] })).toBeNull()
  })

  it('gorivo bez aditiva se ne provjerava', () => {
    expect(additiveQuantityError({ ...base, isHigherQuality: false, details: [] })).toBeNull()
  })

  it('zarez i tačka', () => {
    expect(parseAdditiveLiters('1,5')).toBe(1.5)
    expect(parseAdditiveLiters('abc')).toBeNaN()
    expect(parseAdditiveLiters('')).toBeNull()
  })
})
