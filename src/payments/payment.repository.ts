import { ElectroDBHelper } from '@/db/dynamodb_helper';
import { PaymentEntity } from './payment.entity';

export interface PaymentItem {
    payment_tranx_id: string;
    topup_tranx_id: string;
    request_id: string;
    money_id: string;
    payment_amount: number;
    topup_amount: number;
    payment_done_at: string;
    topup_done_at: string;
    created_at: string;
    del_flg?: number;
}

export const PaymentRepository = new ElectroDBHelper<PaymentItem>(PaymentEntity);
PaymentRepository['idField'] = 'payment_tranx_id';
