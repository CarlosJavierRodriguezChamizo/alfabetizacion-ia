/** Sin espacios ni guiones y en mayúsculas, como se guarda. */
export const ibanLimpio = (v: string) => v.replace(/[\s-]/g, '').toUpperCase();

/** IBAN sin espacios y en mayúsculas, con el dígito de control correcto (ISO 13616, módulo 97). */
export function ibanValido(iban: string): boolean {
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban) || (iban.startsWith('ES') && iban.length !== 24)) return false;
  const num = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (l) => String(l.charCodeAt(0) - 55));
  let resto = 0;
  for (const c of num) resto = (resto * 10 + Number(c)) % 97;
  return resto === 1;
}

/** En grupos de cuatro, como se lee en el banco. */
export const ibanLegible = (iban: string) => iban.replace(/(.{4})(?=.)/g, '$1 ');
