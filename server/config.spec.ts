import { describe, expect, it } from 'vitest';
import { DEFAULT_MODELS, readConfig } from './config';

describe('readConfig', () => {
  it('sin variables: ./ask encendido pero sin clave ni Redis, con los modelos por defecto', () => {
    expect(readConfig({})).toEqual({
      askEnabled: true,
      openRouterKey: null,
      models: [...DEFAULT_MODELS],
      redis: null,
      keyPrefix: 'development',
      githubToken: null,
      botId: true,
    });
  });

  it('lee la clave, Redis, el entorno y la cadena de modelos', () => {
    const config = readConfig({
      OPENROUTER_API_KEY: 'clave',
      KV_REST_API_URL: 'https://redis.example',
      KV_REST_API_TOKEN: 'token',
      VERCEL_ENV: 'production',
      ASK_MODELS: ' a:free , b:free ,',
    });
    expect(config.openRouterKey).toBe('clave');
    expect(config.redis).toEqual({ url: 'https://redis.example', token: 'token' });
    expect(config.keyPrefix).toBe('production');
    expect(config.models).toEqual(['a:free', 'b:free']);
  });

  it('ASK_ENABLED=false apaga ./ask; cualquier otro valor lo deja encendido', () => {
    expect(readConfig({ ASK_ENABLED: 'false' }).askEnabled).toBe(false);
    expect(readConfig({ ASK_ENABLED: 'FALSE' }).askEnabled).toBe(false);
    expect(readConfig({ ASK_ENABLED: 'true' }).askEnabled).toBe(true);
  });

  it('ASK_BOTID=false apaga la verificación anti-bots; sin la variable queda encendida', () => {
    expect(readConfig({ ASK_BOTID: 'false' }).botId).toBe(false);
    expect(readConfig({ ASK_BOTID: 'true' }).botId).toBe(true);
    expect(readConfig({}).botId).toBe(true);
  });

  it('una variable vacía cuenta como ausente', () => {
    expect(readConfig({ OPENROUTER_API_KEY: '  ', KV_REST_API_URL: 'https://x', KV_REST_API_TOKEN: '' })).toMatchObject({
      openRouterKey: null,
      redis: null,
    });
  });
});
