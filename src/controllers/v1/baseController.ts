// src/controllers/base.controller.ts
import { Response } from 'express';
import { AppError } from '@/util/error.util';
import { successResponse, errorResponse } from '@/util/response.util';

export class BaseController {
  protected sendSuccess<T>(res: Response, data: T, message = 'Success', access_token?: string) {
    return res.json(successResponse(data, message, access_token));
  }

  protected sendError(res: Response, error: unknown) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message));
    }
    console.log(error);
    return res.status(500).json(errorResponse('Internal Server Error'));
  }
}
