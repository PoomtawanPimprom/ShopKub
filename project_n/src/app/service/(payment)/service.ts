import { postForm, request } from "../request";

export function CreateOrder(data: unknown): Promise<any> {
  return request("POST", "/api/createOrder", "Failed to create order", data);
}

export function CreatePayment(data: unknown): Promise<any> {
  return request("POST", "/api/createPayment", "Failed to create payment", data);
}

export function UpdatePaymentStatusWhenChecked(data: unknown): Promise<any> {
  return request(
    "PUT",
    "/api/checkPayment",
    "Failed to update payment status",
    data
  );
}

export function UpdateOrderStatus(data: unknown): Promise<any> {
  return request(
    "PUT",
    "/api/updateTransport",
    "Failed to update order status",
    data
  );
}

export function CancelOrder(orderDetailId: number): Promise<any> {
  return request(
    "PUT",
    `/api/cancelOrder/${orderDetailId}`,
    "Failed to cancel order",
    {}
  );
}

export function verifySlip(formdata: unknown): Promise<any> {
  return postForm("/api/verifySlip", "Failed to verify slip", formdata);
}
