import { postForm, request } from "../request";

export function CreateOrder(data: unknown): Promise<any> {
  return request("POST", "/api/createOrder", "Failed to create order", data);
}

export function CreatePayment(data: unknown): Promise<any> {
  return request("POST", "/api/createPayment", "Failed to create payment", data);
}

/** Verifies the slip and marks the order as paid. */
export function UpdatePaymentStatusWhenChecked(
  formData: unknown
): Promise<any> {
  return postForm(
    "/api/checkPayment",
    "Failed to update payment status",
    formData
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
