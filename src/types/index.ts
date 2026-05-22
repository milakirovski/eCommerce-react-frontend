export interface Product {
  id: number;
  title: string;
  slug: string;
  description: string;
  price: string;
  image: string | null;
  featured: boolean;
  active: boolean;
  is_digital: boolean;
  timestamp: string;
}

export interface Cart {
  id: number;
  products: Product[];
  subtotal: string;
  total: string;
}

export interface User {
  email: string;
  full_name: string | null;
}

export interface Address {
  id: number;
  name: string | null;
  nickname: string | null;
  address_type: 'billing' | 'shipping';
  address_line_1: string;
  address_line_2: string | null;
  city: string;
  country: string;
  state: string;
  postal_code: string;
}

export interface Order {
  id: number;
  order_id: string;
  status: 'created' | 'paid' | 'shipped' | 'refunded';
  total: string;
  shipping_total: string;
  timestamp: string;
  updated: string;
  shipping_address: Address | null;
  billing_address: Address | null;
  cart: Cart;
}

export interface ApiError {
  detail?: string;
  [key: string]: string | string[] | undefined;
}
