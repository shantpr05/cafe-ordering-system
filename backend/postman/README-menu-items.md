# Issue #4: Menu Item API tests

AI-assisted implementation. Test locally before submitting. Run migrations and start the API; import the collection into Postman. Run the requests in order on a disposable local database. The collection creates a unique category and item, then cleans up. No results are claimed until executed.

For the unsafe deletion test, create a separate fixture in the same local database using pgAdmin or psql. Replace 123 with the ID of an existing disposable menu item:

```sql
BEGIN;
WITH new_order AS (
  INSERT INTO "Orders" ("customerName", "totalAmount") VALUES ('Issue 4 fixture', 45.00) RETURNING id
)
INSERT INTO "OrderItems" ("orderId", "menuItemId", "quantity", "unitPrice", "subtotal")
SELECT id, 123, 1, 45.00, 45.00 FROM new_order;
COMMIT;
```

Send DELETE /api/menu-items/123 in Postman: expect HTTP 409 and verify the item still exists with GET. Use only a local disposable database. Clean up the fixture order before deleting its item. Verify `npm run typecheck` and `npm run build` in backend. Save actual Postman screenshots if required. Do not mark the issue complete until all checks pass.
