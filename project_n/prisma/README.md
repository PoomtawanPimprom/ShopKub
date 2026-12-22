# __การใช้ Prisma__

---
## ข้อหัว : การทำ Seeding (การ initial value เมื่อมีการสร้างตาราง)

1.เข้าไปในไฟล์ Seed.ts
2.กำหนดข้อมูลที่จะต้องการสร้าง
3.ทำการสร้างคำสั่งในการ insert
จากนั้นทำการ 
```
npx prisma db seed
```
---
## หัวข้อ : การสร้าง database 
1.สร้าง Model ใน file schema.prisma
จากนั้นทำการ
```
npx prisma migrate dev
```


# Run Docker Compose
```
docker-compose up -d --build
```

---
## หัวข้อ : อัปเดตฐานข้อมูลเดิมสำหรับราคาตอนซื้อและคำขอเบิก
1. สำรองฐานข้อมูล
2. `npx prisma migrate dev`
3. รัน `prisma/backfill.sql` หนึ่งครั้ง ก่อนเปิดใช้เวอร์ชันใหม่ (รายการเก่าที่ไม่มีราคาจะไม่ถูกนับในยอดเบิก)
4. ตั้ง `EASYSLIP_RECEIVER_ACCOUNT` ใน `.env` เป็นเลขบัญชีที่รับเงิน (ถ้ามีพร้อมเพย์ด้วย ใส่คั่นด้วย `,`)
