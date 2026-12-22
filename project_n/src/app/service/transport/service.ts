import { request } from "../request";

export function GetAllTransport(): Promise<any> {
  return request("GET", "/api/transport", "Failed to fetch transport data");
}
