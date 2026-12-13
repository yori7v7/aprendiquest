export const avatars = [
  { id: 'questy', label: 'Questy', icon: 'fox' },
  { id: 'buho', label: 'Búho', icon: 'owl' },
  { id: 'conejo', label: 'Conejo', icon: 'rabbit' },
  { id: 'tortuga', label: 'Tortuga', icon: 'turtle' },
] as const
export const accessories = [
  { id: 'brujula', label: 'Brújula violeta', symbol: 'compass', price: 5 },
  { id: 'flor', label: 'Flor de neblina', symbol: 'flower', price: 7 },
  { id: 'bandera', label: 'Bandera de sendero', symbol: 'flag', price: 8 },
  { id: 'montana', label: 'Pin de montaña', symbol: 'mountain', price: 10 },
  { id: 'planeta', label: 'Planeta miniatura', symbol: 'orbit', price: 12 },
  { id: 'sol', label: 'Medallón solar', symbol: 'sun', price: 15 },
  { id: 'luna', label: 'Luna exploradora', symbol: 'moon', price: 18 },
  { id: 'corona', label: 'Corona del mapa', symbol: 'crown', price: 20 },
] as const
export const achievements = [
  { id: 'first', label: 'Primer paso', rule: 'Resuelve correctamente un ejercicio.' },
  { id: 'finish', label: 'Sendero completo', rule: 'Termina una sesión con al menos un acierto.' },
  {
    id: 'perfect',
    label: 'Ruta impecable',
    rule: 'Acierta en todo al primer intento y sin pistas.',
  },
  { id: 'repair', label: 'Otra oportunidad', rule: 'Corrige un ejercicio después de un error.' },
  { id: 'two-worlds', label: 'De un mundo a otro', rule: 'Resuelve ejercicios en dos mundos.' },
  { id: 'three-worlds', label: 'Pasaporte viajero', rule: 'Resuelve ejercicios en tres mundos.' },
  { id: 'formats', label: 'Distintas maneras', rule: 'Resuelve ejercicios en tres modalidades.' },
  {
    id: 'days',
    label: 'Tres días de práctica',
    rule: 'Practica en tres días distintos, a tu ritmo.',
  },
  {
    id: 'challenge',
    label: 'Desafío superado',
    rule: 'Acierta al menos 9 de 10 en una evaluación.',
  },
] as const
export const levels = [
  { xp: 0, label: 'Explorador principiante' },
  { xp: 100, label: 'Aprendiz aventurero' },
  { xp: 250, label: 'Explorador curioso' },
  { xp: 500, label: 'Héroe del conocimiento' },
  { xp: 1000, label: 'Guardián del saber' },
  { xp: 2000, label: 'Maestro de la aventura' },
  { xp: 5000, label: 'Leyenda de AprendiQuest' },
] as const
export function levelFor(xp: number) {
  const index = levels.filter((level) => xp >= level.xp).length - 1
  return { level: index + 1, current: levels[index]!, next: levels[index + 1] }
}
