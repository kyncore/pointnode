// export interface BaseResponse<T = any> {
//   result: 0 | 1;      // 0 -> Fail, 1 -> Success
//   message: string;    // Success or Error message
//   data?: T;           // Response object
//   access_token?: string; // Optional token
// }

// export const successResponse = <T>(data: T, message = 'Success', access_token?: string): BaseResponse<T> => ({
//   result: 1,
//   message,
//   data,
//   access_token,
// });

// export const errorResponse = (message: string, data?: any): BaseResponse => ({
//   result: 0,
//   message,
//   data,
// });



// export interface BaseResponse<T> {
//   result: number;       // 0 = fail, 1 = success
//   message: string;
//   data: T;
//   access_token?: string;
// }

// export function successResponse<T>(
//   data: T,
//   message = 'Success',
//   access_token = ''
// ): BaseResponse<T> {
//   return {
//     result: 1,
//     message,
//     data,
//     access_token,
//   };
// }

// export function errorResponse<T = null>(
//   message = 'Error',
//   data: T = null as any
// ): BaseResponse<T> {
//   return {
//     result: 0,
//     message,
//     data,
//   };
// }


// src/util/response.util.ts
import { BaseResponse } from '@/src/response/v1/base.response';

export const successResponse = <T>(
  data: T,
  message = 'Success',
  accessToken?: string
): BaseResponse<T> => {
  return {
    result: 1,
    message,
    data,
    ...(accessToken ? { access_token: accessToken } : {}),
  };
};

export const errorResponse = (
  message = 'Error'
): BaseResponse<null> => {
  return {
    result: 0,
    message,
    data: null,
  };
};
