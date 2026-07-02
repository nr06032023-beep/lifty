import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger
} from "@nestjs/common";
import type { Request, Response } from "express";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const isInternalServerError = status === 500;

    if (!(exception instanceof HttpException)) {
      this.logger.error("Unhandled backend exception", exception);
    }

    response.status(status).json({
      error: {
        status,
        message: isInternalServerError ? "Internal server error" : "Request failed",
        path: request.url
      }
    });
  }
}
