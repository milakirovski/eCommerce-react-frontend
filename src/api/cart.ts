import client from './client';
import type { Cart } from '../types';

export const getCart = () => client.get<Cart>('/cart/');

export const addToCart = (productId: number) =>
  client.post<Cart>('/cart/update/', { product_id: productId, action: 'add' });

export const removeFromCart = (productId: number) =>
  client.post<Cart>('/cart/update/', { product_id: productId, action: 'remove' });
