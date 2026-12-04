/**
 * Verificación anti-bots de /api/ask. Devuelve true si la petición viene de un bot. Es una función
 * y no el SDK directo para que handle-ask no dependa de Vercel: las pruebas pasan una falsa.
 * Puede lanzar si el servicio de verificación no responde; handle-ask lo trata como "mantenimiento".
 */
export type BotCheck = () => Promise<boolean>;
