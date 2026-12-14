# CampSpace class demonstration additions

This update focuses on demonstrating frontend and backend concepts in the existing CampSpace application.

## Campus Chat

- The chat API uses cursor based pagination with `beforeId` and a configurable batch size.
- The page loads the newest 30 messages first and can request earlier batches.
- The demo button fetches 100 user records from DummyJSON and creates 100 messages using those fetched names.
- Each demo batch is inserted into MySQL through the dedicated demo batch endpoint.
- The chat shows the total message count and how many messages are currently loaded.

## Merch

The feature is isolated in `src/apps/merch`, `server/merch`, and `database/merch`.

- Product data is fetched from DummyJSON and categorized for campus use.
- React Context manages cart items, quantities, removal, and totals.
- Checkout collects a name, phone number, and delivery address.
- Express saves each order and its product snapshots in the Merch MySQL tables.
- The checkout is a demonstration only. No real payment is collected.

## Navigation and layout

Cami AI, Chalkpad, and Class Session have been removed from the app navigation and frontend routes. AI Chat remains available. The standalone tools now use the available content area without the duplicate breadcrumb and app title heading. Workspace and Focus source files were not changed.
