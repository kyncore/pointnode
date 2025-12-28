export interface ApiResponse<T = unknown> {
    code: number;
    result: number;
    message: string;
    data?: T;
    access_token?: string;
}