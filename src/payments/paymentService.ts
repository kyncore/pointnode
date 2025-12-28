import { CreatePaymentSchema } from './payment.validation';
import { formatZodError } from '@/util/schema_util';
import { PaymentModel } from './payment.model';

export const createPayment = async (params: unknown) => {
    const parsed = CreatePaymentSchema.safeParse(params);

    if (!parsed.success) {
        return {
            result: 0,
            message: 'Bad Request',
            data: formatZodError(parsed.error),
        };
    }

    const payment = await PaymentModel.create(parsed.data);

    return {
        result: 1,
        message: 'Success',
        data: {
            payment_tranx_id: payment.payment_tranx_id,
            topup_tranx_id: payment.topup_tranx_id,
            payment_amount: payment.payment_amount,
            topup_amount: payment.topup_amount,
            payment_done_at: payment.payment_done_at,
            topup_done_at: payment.topup_done_at,
        },
    };
};
