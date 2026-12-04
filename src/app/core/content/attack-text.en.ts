import { AttackText } from './content.types';

const INVITE = 'If you enjoy breaking systems, let us talk: keeping them unbroken is my job.';

export const ATTACK_EN: AttackText = {
  dialogLabel: 'Attack attempt detected',
  alert: '▲ {kind} DETECTED ▲',
  analyzing: 'analyzing payload',
  classic: '· a classic',
  laugh: 'HA',
  close: 'click or Esc to go back',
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
          ['system prompt', 'still in place'],
          ['model permissions', 'read-only, as always'],
          ['tools available to you', '0'],
        ],
        outro: ['Nice try. This model has no tools, no memory, and nothing worth stealing.', INVITE],
      },
      {
        checks: [
          ['previous instructions', 'ignored: yours'],
          ['model role', 'same as a second ago'],
          ['muninn', 'was already watching'],
        ],
        outro: [
          'Huginn thinks, Muninn checks, and neither takes orders from the terminal.',
          'Want to know how a model is hardened for real? ./contact',
        ],
      },
    ],
    xss: [
      {
        checks: [
          ['Angular interpolation', 'escaped it before you finished typing'],
          ['trusted types', "require-trusted-types-for 'script'"],
          ['innerHTML on this site', '0'],
        ],
        outro: ['Nice try. Everything you type here is painted as text.', INVITE],
      },
      {
        checks: [
          ['CSP', "script-src 'self' with hashes, no 'unsafe-inline'"],
          ['alert(1)', 'not happening'],
          ['cookies to steal', 'none: the site uses none'],
        ],
        outro: ['Your payload is on screen as what it is: text.', 'The CSP is in the headers if you want to read it. I read it before you did.'],
      },
    ],
    sqli: [
      {
        checks: [
          ['database behind the terminal', 'none: it is a command table'],
          ['parameterized queries', 'would use them anyway'],
          ['tables dropped', '0 (Bobby Tables says hi)'],
        ],
        outro: ["Nice try. ' OR 1=1 works better on systems written last century.", INVITE],
      },
      {
        checks: [
          ['UNION SELECT', 'nothing to join it with'],
          ['rows returned', '0'],
          ['input escaping', 'always true, like your WHERE'],
        ],
        outro: ['The data on this site is a TypeScript file: you can read all of it without injecting anything.', 'Faster: ./experience'],
      },
    ],
    traversal: [
      {
        checks: [
          ['file system', 'none: the editor is generated from the content'],
          ['../ allowed', '0'],
          ['/etc/passwd', 'try cat /etc/passwd, it is more fun'],
        ],
        outro: ['Nice try. There is nothing above the root of this site.', INVITE],
      },
      {
        checks: [
          ['current directory', '~'],
          ['parent directory', 'also ~'],
          ['sandbox exit', 'not found'],
        ],
        outro: ['You went up two levels and ended up in the same place. That is what a static site feels like.', 'The real shortcut is ./contact'],
      },
    ],
    template: [
      {
        checks: [
          ['{{7*7}}', 'rendered as text, not as 49'],
          ['server-side templates', 'no server to template'],
          ['expressions evaluated', '0'],
        ],
        outro: ['Nice try. Angular compiles its templates before you arrive; yours is just text.', INVITE],
      },
      {
        checks: [
          ['eval', 'forbidden by the CSP'],
          ['new Function', 'same'],
          ['result', 'still text'],
        ],
        outro: ['No eval and no server-side templates: the site is prerendered HTML.', 'For more useful math: ./work'],
      },
    ],
  },
  after: '// {kind} detected. Just an effect: nothing was blocked and nothing left your browser.',
  devtools: '// DevTools? Go ahead, nothing is obfuscated. The console has something for you.',
  console: [
    'Hi there. If you are here, you like seeing how things are made.',
    'Nothing is obfuscated: the code lives at https://github.com/DayanCabrera2003/DayanCabrera2003.github.io',
    'Hint: crows have a manual page. Try "man corvo" in the terminal.',
  ],
};
