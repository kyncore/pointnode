export interface BaseResponse<T> {
  result: 0 | 1;
  message: string;
  data: T;
  access_token?: string;
}
