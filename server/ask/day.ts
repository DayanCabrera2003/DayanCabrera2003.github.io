// El día de los límites es el de Asunción, como el reloj del sitio: "vuelve mañana" significa lo
// mismo para el visitante que para Dayan.
const FORMAT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Asuncion',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Fecha de Asunción como AAAA-MM-DD. Recibe el instante; devuelve el día que va en las claves. */
export function asuncionDay(now: Date): string {
  return FORMAT.format(now);
}
