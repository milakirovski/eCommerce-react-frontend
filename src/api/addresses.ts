import client from './client';
import type { Address } from '../types';

export const listAddresses = () => client.get<Address[]>('/addresses/');

export const createAddress = (data: Omit<Address, 'id'>) =>
  client.post<Address>('/addresses/', data);

export const updateAddress = (id: number, data: Partial<Omit<Address, 'id'>>) =>
  client.put<Address>(`/addresses/${id}/`, data);
