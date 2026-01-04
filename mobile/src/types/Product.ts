export interface Product {
  id: number;
  name: string;
  brand_id: number;
  category_id: number;
  barcode: string | null;
  composition: string;
  additives: string | null;
  nutrition_score: 'A' | 'B' | 'C' | 'D' | 'E';
  color_code: 'green' | 'orange' | 'red';
  image_url: string | null;
  created_at: string;
  updated_at: string;
  brand?: Brand;
  category?: Category;
}

export interface Brand {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface ApiResponse<T> {
  data: T;
  pagination?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}







