export interface ProductData {
  user_request_id: string; 
  product_id: string;
  request_id: string;
  user_id: string;
  create_at: string;       
  expire_in: string;       
  name?: string;
  price?: number;
  description?: string;
}