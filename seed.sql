INSERT INTO customers VALUES (1,'Tariro Moyo'),(2,'Tendai Dube'),(3,'Rudo Ncube');
INSERT INTO recipients VALUES (1,1,'Nyasha Moyo'),(2,1,'Farai Banda'),(3,2,'Kuda Dube'),(4,3,'Chipo Ncube');
WITH sample(customer,recipient,amount,status,age) AS (
  VALUES (1,1,12500,'PENDING','-2 hours'),(1,2,5000,'PAID','-1 day'),
         (1,1,10000,'FAILED','-3 days'),(1,2,20000,'CANCELLED','-5 days'),
         (1,1,6667,'PENDING','-10 minutes'),(2,3,100000,'PAID','-2 hours'),
         (2,3,8000,'PAID','-1 month'),(2,3,4000,'FAILED','-4 hours'),
         (2,3,30000,'PENDING','-3 hours'),(2,3,2000,'CANCELLED','-2 days')
)
INSERT INTO transfers (customer_id,recipient_id,amount_cents,fee_cents,total_cents,status,created_at)
SELECT customer,recipient,amount,MAX(200,(amount*3+50)/100),
       amount+MAX(200,(amount*3+50)/100),status,strftime('%Y-%m-%dT%H:%M:%fZ','now',age)
FROM sample;
