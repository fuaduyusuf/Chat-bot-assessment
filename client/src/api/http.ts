import { getDeviceId } from "../utils/deviceId";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options: Omit<RequestInit, "headers"> = {},
): Promise<T> {
  let response: Response;
  try {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-device-id": getDeviceId(),
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new ApiError(
      "Could not reach the server. Check your connection and try again.",
      0,
    );
  }

  const body = (await response
    .json()
    .catch(() => null)) as ApiResponse<T> | null;
  if (!body && [502, 503, 504].includes(response.status)) {
    throw new ApiError(
      "Could not reach the server. Check your connection and try again.",
      response.status,
    );
  }
  if (!response.ok || !body?.success) {
    throw new ApiError(
      body?.message ?? `Request failed (${response.status})`,
      response.status,
    );
  }
  return body.data;
}
