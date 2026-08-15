import { createMiddleware } from 'hono/factory';
import type { Env } from '../types';

type Variables = { deviceId: string };

export const authMiddleware = createMiddleware<{ Bindings: Env; Variables: Variables }>(async (c) => {
  // Sprint 0 containment: all legacy device tokens are invalid because they
  // were rooted in a client-embedded enrollment secret.
  return c.json({
    error: 'AI device identity is not configured',
    code: 'AI_DEVICE_IDENTITY_NOT_CONFIGURED',
  }, 503);
});