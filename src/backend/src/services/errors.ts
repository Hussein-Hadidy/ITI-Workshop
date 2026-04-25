import { Response } from 'express';
import { ZodError, ZodTypeAny, z } from 'zod';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>
  ) {
    super(message);
  }
}

export function toFieldErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path.join('.') || '_';
    if (!out[field]) out[field] = issue.message;
  }
  return out;
}

export function validate<T extends ZodTypeAny>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new HttpError(400, 'Validation failed', toFieldErrors(result.error));
  }
  return result.data;
}

export function handleError(res: Response, err: unknown): void {
  if (err instanceof HttpError) {
    const payload: { message: string; errors?: Record<string, string> } = {
      message: err.message,
    };
    if (err.fields) payload.errors = err.fields;
    res.status(err.status).json(payload);
    return;
  }
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
}
