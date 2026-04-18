import { Response } from 'express';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>
  ) {
    super(message);
  }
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
