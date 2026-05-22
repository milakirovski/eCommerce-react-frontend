import client from './client';
import type { User } from '../types';

export const login = (email: string, password: string) =>
  client.post<{ user: User }>('/auth/login/', { email, password });

export const register = (email: string, password: string, full_name?: string) =>
  client.post<{ user: User }>('/auth/register/', { email, password, full_name });

export const logout = () => client.post('/auth/logout/');

export const getMe = () => client.get<User>('/auth/me/');
