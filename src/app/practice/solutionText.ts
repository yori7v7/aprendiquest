// Corrige la presentación sin cambiar el contenido reproducible de sesiones guardadas.
export function solutionText(line: string) {
  return line.replace(/([Ss])obran 1\b/g, '$1obra 1').replace(/([ap]\. m\.)\.$/, '$1')
}
