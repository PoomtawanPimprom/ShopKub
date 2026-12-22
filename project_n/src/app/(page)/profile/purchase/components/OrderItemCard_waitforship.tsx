import { orderItemInterface } from "@/app/interface/orderItemInterface";
import { productInterface } from "@/app/interface/productInterface";

/** Ordered product together with the details of its order item. */
export type WaitForShipProduct = productInterface &
  Pick<
    orderItemInterface,
    "quantity" | "color" | "size" | "updatedAt" | "orderItemStatusId"
  > & {
    orderItemId: number;
    total: number;
  };

interface prop {
  product: WaitForShipProduct;
}

export default function OrderItemCard_waitforship({ product }: prop) {
  const renderWord = (status:number) =>{
    switch (status) {
      case 2:
        return <p className="text-gray-600">ชำระเงินเมื่อ : {new Date(product.updatedAt).toLocaleDateString()}</p>

      case 3:
        return<p className="text-gray-600">จัดส่งเมื่อ : {new Date(product.updatedAt).toLocaleDateString()}</p>
    
      default:
        break;
    }
  }

  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center sm:gap-4 p-4  hover:bg-zinc-200 dark:hover:bg-zinc-700 border-gray-200"
    >
      {/* Image */}
      <div className="w-24 h-24 sm:w-32 sm:h-32">
        <img
          src={product.image?.image1}
          alt="image"
          className="w-full h-full object-cover rounded-lg"
        />
      </div>

      {/* Product Info */}
      <div className="mt-3 sm:mt-0 flex-1">
        <p className="text-lg font-semibold text-gray-800 dark:text-zinc-50">
          {product.name}
        </p>
        <p className="text-gray-600 dark:text-zinc-300">
          {product.color ? "สีของสินค้า : " + product.color : ""}
        </p>
        <p className="text-gray-600 dark:text-zinc-300">
          {product.size ? "ไซส์ของสินค้า : " + product.size : ""}
        </p>
        <p className="text-gray-600 dark:text-zinc-300">จำนวน : {product.quantity}</p>
        {renderWord(product.orderItemStatusId)}
        
        
      </div>

      {/* Price Info */}
      <div className="mt-3 sm:mt-0 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
        <p className="text-lg font-semibold text-gray-800 dark:text-zinc-100">
          ราคา: {product.quantity * product.price!} บาท
        </p>
      </div>
    </div>
  );
}
