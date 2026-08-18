import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

const SENSITIVE_HEADER_KEYS = new Set(['authorization', 'cookie', 'set-cookie']);
const SENSITIVE_BODY_KEYS = new Set([
  'password',
  'token',
  'accesstoken',
  'access_token',
]);
const MAX_LOGGED_CHARS = 2000;

function redactHeaders(headers: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(headers)) {
    result[key] = SENSITIVE_HEADER_KEYS.has(key.toLowerCase()) ? '[REDACTED]' : value;
  }
  return result;
}

function redactBody(body: unknown): unknown {
  if (!body || typeof body !== 'object') return body;
  const clone: Record<string, unknown> = { ...(body as Record<string, unknown>) };
  for (const key of Object.keys(clone)) {
    if (SENSITIVE_BODY_KEYS.has(key.toLowerCase())) clone[key] = '[REDACTED]';
  }
  return clone;
}

function stringifyTruncated(value: unknown): string {
  let text: string;
  try {
    text = JSON.stringify(value);
  } catch {
    text = String(value);
  }
  return text && text.length > MAX_LOGGED_CHARS
    ? `${text.slice(0, MAX_LOGGED_CHARS)}...[truncated]`
    : text;
}

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();
    const { method, originalUrl, ip, query, params, body } = req;

    this.logger.debug(
      `--> ${method} ${originalUrl} | headers=${stringifyTruncated(redactHeaders(req.headers))} | query=${stringifyTruncated(query)} | params=${stringifyTruncated(params)} | body=${stringifyTruncated(redactBody(body))}`,
    );

    const chunks: Buffer[] = [];
    const originalEnd = res.end.bind(res);
    // Response bodies from res.json()/res.send() ultimately flow through res.end(); capture
    // whatever chunk is passed there so we can log the actual payload that went out.
    (res as unknown as { end: typeof res.end }).end = ((...args: unknown[]) => {
      const [chunk] = args;
      if (chunk && typeof chunk !== 'function') {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      return (originalEnd as (...a: unknown[]) => Response)(...args);
    }) as typeof res.end;

    res.on('finish', () => {
      const durationMs = Date.now() - start;
      const { statusCode } = res;
      const responseBody = stringifyTruncated(
        redactBody(safeJsonParse(Buffer.concat(chunks).toString('utf8'))),
      );

      const message = `<-- ${method} ${originalUrl} ${statusCode} ${durationMs}ms | ip=${ip} | responseHeaders=${stringifyTruncated(redactHeaders(res.getHeaders() as Record<string, unknown>))} | responseBody=${responseBody}`;

      if (statusCode >= 500) this.logger.error(message);
      else if (statusCode >= 400) this.logger.warn(message);
      else this.logger.log(message);
    });

    next();
  }
}

function safeJsonParse(raw: string): unknown {
  if (!raw) return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}
