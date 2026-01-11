export interface ProductEmagInterface {
  id: string;
  price: number;
  specification: Record<string, string | number | boolean>;
  stock: boolean;
  code: string;
  title: string;
  description: string;
  category: string;
  type: string;
  profile: File;
  link: string;
}
export interface UpdateProductEmagDto {
  title?: string;
  description?: string;
  price?: number;
  specification?: Record<string, string | number | boolean>;
  stock?: boolean;
  code?: string;
  category?: string;
  type?: string;
  stars?: number;
  link?: string;
}
