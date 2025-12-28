import { Request, Response } from 'express';
import { getRequestInfo } from '@/src/requestInfo/requestInfoService';
export const RequestInfoController = {
    get: async (req: Request, res: Response) => {
        try {
            const result = await getRequestInfo(req.body);
            return res.status(result.result === 1 ? 200 : 400).json(result);
        } catch (err) {
            console.error('REQUEST INFO CONTROLLER ERROR:', err);
            return res.status(500).json({
                result: 0,
                message: 'Internal Server Error',
            });
        }
    },
};
