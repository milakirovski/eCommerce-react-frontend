import client from './client';
import type { Order } from '../types';

export const listOrders = () => client.get<Order[]>('/orders/');

export const getOrder = (orderId: string) =>
  client.get<Order>(`/orders/${orderId}/`);

export const checkout = (data: {
  shipping_address_id?: number;
  billing_address_id?: number;
  payment_token?: string;
}) => client.post<Order>('/orders/checkout/', data);
