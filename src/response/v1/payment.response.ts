// src/responses/v1/payment.response.ts
import { BaseResponse } from '@/util/response.util';
import { PaymentData } from '@/src/types/v1/payment.types';

export type PaymentResponse = BaseResponse<PaymentData>;
