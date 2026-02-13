import { Injectable, InternalServerErrorException, Logger, Scope } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';

interface ErrorWithResponse {
  response?: {
    data?: {
      error?: string;
      error_description?: string;
      message?: string;
    };
  };
}

/**
 * Type guard to check for response data without 'any'
 */
function hasResponseData(err: unknown): err is ErrorWithResponse {
  return (
    typeof err === 'object' &&
    err !== null &&
    'response' in err &&
    typeof (err as ErrorWithResponse).response?.data === 'object'
  );
}

@Injectable({ scope: Scope.TRANSIENT })
export class AppLogger extends Logger {
  constructor(
    context: string,
    private isService: boolean = false,
  ) {
    super(context);
  }

  get exceptionType() {
    return this.isService ? RpcException : InternalServerErrorException;
  }

  /**
   * Captures, logs, and returns a standardized exception
   */
  handleRpcError(event: string, err: unknown) {
    if (err instanceof this.exceptionType) return err;

    const isErr = err instanceof Error;
    const errWithResponse = hasResponseData(err) ? err.response?.data : null;

    const errorMessage =
      errWithResponse?.error_description ||
      errWithResponse?.message ||
      (isErr ? err.message : 'Internal Service Error');

    const errorDetail = errWithResponse || (isErr ? err.stack : err) || 'No additional details';

    this.error(`[${event}] failed: ${errorMessage}`, errorDetail);

    const params = {
      success: false,
      event,
      message: errorMessage,
      timestamp: new Date().toISOString(),
    };

    return new this.exceptionType(params);
  }
}
