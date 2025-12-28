import { ElectroDBHelper } from '@/db/dynamodb_helper';
import { RequestInfoEntity } from './requestInfo.entity';

export interface WalletItem {
    wallet_id: string;
    request_id: string;
    name: string;
    money_id: string;
    point_amount: number;
    money_amount: number;
    created_at: string;
    del_flg?: number;
}

export const RequestInfoRepository =
    new ElectroDBHelper<WalletItem>(RequestInfoEntity);
