-- Run once, right after the schema change that added OrderItem.unitPrice and
-- OrderItem.withdrawalRequestId, before the new version goes live. Back up the database first.

-- Paid items from before prices were recorded get the product's current price,
-- the closest there is to what was paid. Check for raised prices beforehand.
UPDATE OrderItem oi
JOIN Product p ON p.id = oi.productId
SET oi.unitPrice = p.price
WHERE oi.unitPrice IS NULL AND oi.orderItemStatusId IN (2, 3);

-- Slips used before Payment.slipRef existed have their reference after a "#".
UPDATE IGNORE Payment
SET slipRef = SUBSTRING_INDEX(moneySlip, '#', -1)
WHERE paymentStatusId = 2 AND slipRef IS NULL AND moneySlip LIKE '%#%';

-- Reject the pending requests that do not say which items they cover. Their
-- amount was not calculated by the server; the store can send a new request.
UPDATE WithdrawalRequest
SET statusId = 3,
    approvedAt = UTC_TIMESTAMP(3),
    message = 'ระบบปรับวิธีคิดยอดเงิน กรุณาส่งคำขอเบิกใหม่'
WHERE statusId = 1
  AND id NOT IN (
    SELECT withdrawalRequestId FROM OrderItem WHERE withdrawalRequestId IS NOT NULL
  );

-- Release the items of those requests. Approving used to mark every item of
-- the store, so also release the ones that were not shipped, and so were never
-- part of an amount: unpaid (1) and waiting to be shipped (2).
UPDATE OrderItem
SET Already_withdrawn = 0
WHERE (Already_withdrawn = 1 AND withdrawalRequestId IS NULL)
   OR (Already_withdrawn = 2 AND orderItemStatusId IN (1, 2));
