import { describe, expect, it } from 'vitest';
import { getDemoDays, getDemoReply, services } from '@/lib/demo-assistant';
describe('Reglas de la demostración dental', () => {
  it('muestra los cuatro precios solicitados', () => { expect(services.map(service => service.price)).toEqual(['S/ 80', 'S/ 150', 'S/ 450', 'Gratis']); });
  it('responde el precio de limpieza', () => { expect(getDemoReply('¿Cuánto cuesta la limpieza?').text).toContain('S/ 150'); });
  it('atiende sábados de 9 a 8', () => { expect(getDemoReply('¿Atienden los sábados?').text).toContain('lunes a sábado de 9:00 AM a 8:00 PM'); });
  it('agenda mañana solo como prueba', () => { const reply = getDemoReply('Quiero agendar una cita para mañana'); expect(reply.booking).toBe(true); expect(reply.text).toContain('no se enviará ninguna solicitud'); });
  it('excluye los domingos en la agenda', () => { const days = getDemoDays(new Date(2026, 11, 26, 12)); expect(days[0]?.value).toBe('2026-12-28'); expect(days).toHaveLength(3); });
  it('no inventa respuestas a consultas desconocidas', () => { expect(getDemoReply('¿Qué marca de implantes usan?').text).toContain('respuestas simuladas'); });
});
