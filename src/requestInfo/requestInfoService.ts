import { RequestInfoSchema } from './requestInfo.validation';
import { formatZodError } from '@/util/schema_util';
import { RequestInfoModel } from './requestInfo.model';

export const getRequestInfo = async (params: unknown) => {
    const parsed = RequestInfoSchema.safeParse(params);

    if (!parsed.success) {
        return {
            result: 0,
            message: 'Bad Request',
            data: formatZodError(parsed.error),
        };
    }

    const wallets = await RequestInfoModel.getWalletsByRequestId(
        parsed.data.request_id
    );

    return {
        result: 1,
        message: 'Success',
        data: {
            wallet: wallets.map(w => ({
                name: w.name,
                money_id: w.money_id,
                wallet_id: w.wallet_id,
                point_amount: w.point_amount,
                money_amount: w.money_amount,
            })),
        },
    };
};
