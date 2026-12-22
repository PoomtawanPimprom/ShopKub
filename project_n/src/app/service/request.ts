import axios, { type AxiosRequestConfig } from "axios";

type Method = "GET" | "POST" | "PUT" | "DELETE";

const JSON_HEADERS = { "Content-Type": "application/json" };

/**
 * Sends the request and returns the response body. On failure it throws an
 * Error with the message sent by the API, or `fallbackMessage` without one.
 */
async function send(
  config: AxiosRequestConfig,
  fallbackMessage: string
): Promise<any> {
  try {
    const response = await axios.request(config);
    return response.data;
  } catch (error) {
    const apiMessage = axios.isAxiosError(error)
      ? error.response?.data?.message
      : undefined;
    throw new Error(apiMessage || fallbackMessage);
  }
}

/** Calls the API with a JSON body. */
export function request(
  method: Method,
  url: string,
  fallbackMessage: string,
  data?: unknown
): Promise<any> {
  return send({ method, url, data, headers: JSON_HEADERS }, fallbackMessage);
}

/** Posts form data; the browser sets the multipart header itself. */
export function postForm(
  url: string,
  fallbackMessage: string,
  formData: unknown
): Promise<any> {
  return send({ method: "POST", url, data: formData }, fallbackMessage);
}

/** fetch() with a JSON body and header, for callers that check the response themselves. */
export function fetchJson(
  method: Method,
  url: string,
  body?: unknown,
  init?: RequestInit
): Promise<Response> {
  return fetch(url, {
    ...init,
    method,
    headers: JSON_HEADERS,
    body: JSON.stringify(body),
  });
}
