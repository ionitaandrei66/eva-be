export interface ProductInterface {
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
  pictures: File[];
  stars: number;
}
export interface UpdateProductDto {
  title?: string;
  description?: string;
  price?: number;
  specification?: Record<string, string | number | boolean>;
  stock?: boolean;
  code?: string;
  category?: string;
  type?: string;
  stars?: number;
}
