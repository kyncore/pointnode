import { RequestInfoRepository } from './requestInfo.repository';

export const RequestInfoModel = {
    async getWalletsByRequestId(requestId: string) {
        const result = await RequestInfoRepository.entity.query
            .primary({ request_id: requestId })
            .go();

        return result.data ?? [];
    },
};
