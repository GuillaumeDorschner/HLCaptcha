// tests/services/redis/redisClient.test.ts

import { RedisClient } from '../../../src/services/redis/redisClient';

describe('RedisClient (singleton)', () => {
  let fakeRedis: { get: jest.Mock; set: jest.Mock };

  beforeEach(() => {
    fakeRedis = {
      get: jest.fn().mockResolvedValue('valeur'),
      set: jest.fn().mockResolvedValue('OK'),
    };
  });

  it('doit utiliser le mock passé en paramètre', async () => {
    const clientInstance = RedisClient.getInstance(fakeRedis as any);

    expect(clientInstance).toBeInstanceOf(RedisClient);

    await (clientInstance as any).client.set('clé', 'valeur');

    expect(fakeRedis.set).toHaveBeenCalledWith('clé', 'valeur');
  });

  it('retourne toujours la même instance', () => {
    const c1 = RedisClient.getInstance(fakeRedis as any);
    const c2 = RedisClient.getInstance(); // sans argument, récupère la même
    expect(c1).toBe(c2);
  });
});
