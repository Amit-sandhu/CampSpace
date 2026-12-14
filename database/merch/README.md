# CampSpace Merch database module

This folder contains the isolated MySQL schema for the Merch class demonstration.

- `merch_orders` stores each signed in user's checkout details and order total.
- `merch_order_items` stores the product snapshot and quantity for each order.
- The backend schema is loaded from `server/merch/schema.sql` when the API starts.
- This copy is kept here with the database learning materials for review.

The checkout is a classroom simulation. It does not collect payments.
