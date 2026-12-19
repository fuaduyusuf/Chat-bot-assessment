export class AppError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

const createError = (message: string, statusCode: number): AppError =>
  new AppError(message, statusCode);

export default createError;
