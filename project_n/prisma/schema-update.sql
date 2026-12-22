-- AlterTable
ALTER TABLE `OrderItem` ADD COLUMN `unitPrice` DOUBLE NULL,
    ADD COLUMN `withdrawalRequestId` INTEGER NULL;

-- AlterTable
ALTER TABLE `Payment` ADD COLUMN `slipRef` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Payment_slipRef_key` ON `Payment`(`slipRef`);

-- AddForeignKey
ALTER TABLE `OrderItem` ADD CONSTRAINT `OrderItem_withdrawalRequestId_fkey` FOREIGN KEY (`withdrawalRequestId`) REFERENCES `WithdrawalRequest`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

