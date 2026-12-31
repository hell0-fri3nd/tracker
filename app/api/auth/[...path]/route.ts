import { auth } from '@/lib/session';

export const { GET, POST, PUT, PATCH, DELETE } = auth.handler();
