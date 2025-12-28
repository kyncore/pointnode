import { ElectroDBHelper } from '@/db/dynamodb_helper';
import { ProductEntity } from './product.entity';

export interface ProductItem {
    user_request_id: string;
    product_id: string;
    request_id: string;
    user_id: string;
    created_at: string;
    expire_in: number;
    del_flg?: number;
}

export const ProductRepository = new ElectroDBHelper<ProductItem>(ProductEntity);

ProductRepository['idField'] = 'user_request_id';
