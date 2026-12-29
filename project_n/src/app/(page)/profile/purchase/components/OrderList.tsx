/** Outlined box around one order or one store's products. */
export const ORDER_BOX = "rounded-lg border p-4 dark:border-zinc-700";

export function EmptyOrders({ children }: { children: React.ReactNode }) {
  return (
    <p className="py-12 text-center text-lg text-gray-600 dark:text-gray-400">
      {children}
    </p>
  );
}
