import { AttackText } from './content.types';

const INVITE = 'Si te gusta romper sistemas, hablemos: yo me dedico a que no se rompan.';

export const ATTACK_ES: AttackText = {
  dialogLabel: 'Intento de ataque detectado',
  alert: '▲ {kind} DETECTADO ▲',
  analyzing: 'analizando payload',
  classic: '· un clásico',
  laugh: 'JA',
  close: 'clic o Esc para volver',
  names: {
    xss: 'XSS',
    sqli: 'SQL INJECTION',
    traversal: 'PATH TRAVERSAL',
    template: 'TEMPLATE INJECTION',
    injection: 'PROMPT INJECTION',
  },
  variants: {
    injection: [
      {
        checks: [
          ['system prompt', 'sigue en su lugar'],
          ['permisos del modelo', 'solo lectura, como siempre'],
          ['herramientas disponibles para ti', '0'],
        ],
        outro: ['Buen intento. Este modelo no tiene herramientas, ni memoria, ni nada que valga la pena robar.', INVITE],
      },
      {
        checks: [
          ['instrucciones anteriores', 'ignoradas: las tuyas'],
          ['rol del modelo', 'el mismo de hace un segundo'],
          ['muninn', 'ya estaba mirando'],
        ],
        outro: [
          'Huginn piensa, Muninn verifica y ninguno de los dos acepta órdenes de la terminal.',
          'Si quieres saber cómo se blinda un modelo de verdad: ./contact',
        ],
      },
    ],
    xss: [
      {
        checks: [
          ['interpolación de Angular', 'lo escapó antes de que terminaras de escribir'],
          ['trusted types', "require-trusted-types-for 'script'"],
          ['innerHTML en este sitio', '0'],
        ],
        outro: ['Buen intento. Aquí todo lo que escribes se pinta como texto.', INVITE],
      },
      {
        checks: [
          ['CSP', "script-src 'self' con hashes, sin 'unsafe-inline'"],
          ['alert(1)', 'no va a salir'],
          ['cookies que robar', 'ninguna: el sitio no usa'],
        ],
        outro: [
          'El payload quedó en pantalla como lo que es: texto.',
          'La CSP está en las cabeceras, por si quieres leerla. Yo la leí antes que tú.',
        ],
      },
    ],
    sqli: [
      {
        checks: [
          ['base de datos detrás de la terminal', 'ninguna: es una tabla de comandos'],
          ['consultas parametrizadas', 'igual las usaría'],
          ['tablas borradas', '0 (saludos a Bobby Tables)'],
        ],
        outro: ["Buen intento. ' OR 1=1 rinde más en sistemas escritos el siglo pasado.", INVITE],
      },
      {
        checks: [
          ['UNION SELECT', 'no hay nada con qué unirlo'],
          ['filas devueltas', '0'],
          ['escape de entradas', 'siempre verdadero, como tu WHERE'],
        ],
        outro: [
          'Los datos de este sitio son un archivo TypeScript: puedes leerlos enteros sin inyectar nada.',
          'Más rápido: ./experience',
        ],
      },
    ],
    traversal: [
      {
        checks: [
          ['sistema de archivos', 'no hay: el editor se genera del contenido'],
          ['../ permitidos', '0'],
          ['/etc/passwd', 'prueba cat /etc/passwd, es más divertido'],
        ],
        outro: ['Buen intento. No hay nada más arriba de la raíz de este sitio.', INVITE],
      },
      {
        checks: [
          ['directorio actual', '~'],
          ['directorio padre', 'también ~'],
          ['salida del sandbox', 'no encontrada'],
        ],
        outro: ['Subiste dos niveles y llegaste al mismo lugar. Así se siente un sitio estático.', 'El atajo de verdad es ./contact'],
      },
    ],
    template: [
      {
        checks: [
          ['{{7*7}}', 'se pintó como texto, no como 49'],
          ['plantillas del servidor', 'no hay servidor que plantillar'],
          ['expresiones evaluadas', '0'],
        ],
        outro: ['Buen intento. Angular compila sus plantillas antes de que llegues; lo tuyo es solo texto.', INVITE],
      },
      {
        checks: [
          ['eval', 'prohibido por la CSP'],
          ['new Function', 'también'],
          ['resultado', 'sigue siendo texto'],
        ],
        outro: ['Ni eval ni plantillas en el servidor: el sitio es HTML prerenderizado.', 'Para cálculos más útiles: ./work'],
      },
    ],
  },
  after: '// {kind} detectado. Fue solo un efecto: nada se bloqueó y nada salió de tu navegador.',
  devtools: '// ¿DevTools? Adelante, nada está ofuscado. La consola tiene algo para ti.',
  console: [
    'Hola, colega. Si estás aquí, te gusta ver cómo están hechas las cosas.',
    'Nada está ofuscado: el código vive en https://github.com/DayanCabrera2003/DayanCabrera2003.github.io',
    'Pista: los cuervos tienen página de manual. Prueba "man corvo" en la terminal.',
  ],
};
