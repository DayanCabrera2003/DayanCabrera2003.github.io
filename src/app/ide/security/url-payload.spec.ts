import { detectAttack } from '../../core/security/attack-patterns';
import { urlPayload } from './url-payload';

describe('urlPayload', () => {
  it('junta parámetros y fragmento, decodificados', () => {
    expect(urlPayload('?q=%3Cscript%3Ealert(1)', '')).toBe('q=<script>alert(1)');
    expect(urlPayload('', '#editor')).toBe('editor');
  });

  it('decodifica doble, como mandan los escáneres', () => {
    expect(urlPayload('?q=%253Csvg%2Fonload%3Dalert(1)%253E', '')).toBe('q=<svg/onload=alert(1)>');
  });

  it('no falla con secuencias mal formadas', () => {
    expect(urlPayload('?q=%E0%A4%A', '')).toBe('q=%E0%A4%A');
  });

  it('los parámetros normales de campañas y redes no son ataques', () => {
    for (const search of ['?utm_source=linkedin&utm_medium=social', '?fbclid=IwAR0abc', '?ref=github', '?lang=es']) {
      expect(detectAttack(urlPayload(search, '#editor'))).withContext(search).toBeNull();
    }
  });
});
