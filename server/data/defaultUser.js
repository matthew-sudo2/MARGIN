import { hashPassword } from '../utils/password.js';

export const DEFAULT_USER_EMAIL = 'demo@margin.app';
export const DEFAULT_USER_PASSWORD = 'margin123';

export function buildDefaultUser() {
  return {
    id: 'user-demo',
    name: 'Mara Ellis',
    email: DEFAULT_USER_EMAIL,
    passwordHash: hashPassword(DEFAULT_USER_PASSWORD),
    role: 'Workspace owner',
    createdAt: new Date().toISOString(),
  };
}
