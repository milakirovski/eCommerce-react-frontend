import client from './client';
import type { Product } from '../types';

export const listProducts = (search?: string) =>
  client.get<Product[]>('/products/', { params: search ? { q: search } : {} });

export const getFeaturedProducts = () =>
  client.get<Product[]>('/products/featured/');

export const getProduct = (slug: string) =>
  client.get<Product>(`/products/${slug}/`);
