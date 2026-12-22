-- Run once, right after the schema change that added OrderItem.unitPrice and
-- OrderItem.withdrawalRequestId. Back up the database first.

-- Paid items from before prices were recorded get the product's current price,
-- the closest there is to what was paid. Check for raised prices beforehand.
UPDATE OrderItem oi
JOIN Product p ON p.id = oi.productId
SET oi.unitPrice = p.price
WHERE oi.unitPrice IS NULL AND oi.orderItemStatusId IN (2, 3);

-- Link the shipped items of pending requests to the store's oldest one.
UPDATE OrderItem oi
JOIN (
  SELECT storeId, MIN(id) AS id
  FROM WithdrawalRequest
  WHERE statusId = 1
  GROUP BY storeId
) request ON request.storeId = oi.storeId
SET oi.withdrawalRequestId = request.id
WHERE oi.Already_withdrawn = 1
  AND oi.orderItemStatusId = 3
  AND oi.withdrawalRequestId IS NULL;

-- Requests used to mark every item of the store. Release the ones that were
-- not shipped, and so were never part of the amount.
UPDATE OrderItem
SET Already_withdrawn = 0
WHERE (Already_withdrawn = 1 AND withdrawalRequestId IS NULL)
   OR (Already_withdrawn = 2 AND orderItemStatusId = 2);
