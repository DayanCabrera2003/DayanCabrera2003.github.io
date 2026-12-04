export const ASUNCION_TIME_ZONE = 'America/Asuncion';

/** Valor que lleva el HTML prerenderizado: al compilar no hay una hora que tenga sentido mostrar. */
export const NEUTRAL_TIME = '--:--:--';

// en-GB con h23 da siempre HH:MM:SS con dos dígitos, sin "a. m." ni "24:00".
const FORMAT = new Intl.DateTimeFormat('en-GB', {
  timeZone: ASUNCION_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

/** Hora de Asunción para una fecha. Recibe la fecha; devuelve HH:MM:SS. */
export function asuncionTime(date: Date): string {
  return FORMAT.format(date);
}

/** Si a esa hora Dayan probablemente duerme (de 1:00 a 7:59). Recibe HH:MM:SS. */
export function isAsleep(time: string): boolean {
  if (time === NEUTRAL_TIME) return false;
  const hour = Number(time.slice(0, 2));
  return hour >= 1 && hour < 8;
}
