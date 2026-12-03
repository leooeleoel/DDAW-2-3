import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import type { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import { AuthGuard } from '../../src/auth/auth.guard.js';

describe('AuthGuard', () => {
  it('rejects a protected request without an access token', async () => {
    const request = { headers: {} };
    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;
    const jwtService = { verifyAsync: vi.fn() };
    const reflector = { getAllAndOverride: vi.fn().mockReturnValue(false) };
    const guard = new AuthGuard(
      jwtService as unknown as JwtService,
      reflector as unknown as Reflector,
    );

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it('stores the verified claims on request.usuario', async () => {
    const claims = {
      sub: 1,
      email: 'ana@example.com',
      role: 'usuario',
    };
    const request = { headers: { authorization: 'Bearer token' } };
    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;
    const jwtService = { verifyAsync: vi.fn().mockResolvedValue(claims) };
    const reflector = { getAllAndOverride: vi.fn().mockReturnValue(false) };
    const guard = new AuthGuard(
      jwtService as unknown as JwtService,
      reflector as unknown as Reflector,
    );

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request).toHaveProperty('usuario', claims);
  });
});
