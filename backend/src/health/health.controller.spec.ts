import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

describe('HealthController', () => {
  it('delega a verificação ao serviço e devolve a resposta', async () => {
    const response = {
      status: 'ok',
      application: 'DevFlix API',
      database: 'connected',
      timestamp: '2026-11-03T18:00:00.000Z',
    };
    const check = vi.fn().mockResolvedValue(response);
    const module = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: HealthService, useValue: { check } }],
    }).compile();

    try {
      await expect(module.get(HealthController).check()).resolves.toEqual(response);
      expect(check).toHaveBeenCalledOnce();
    } finally {
      await module.close();
    }
  });
});
