-- ==============================================================================
-- Boss Rap Motor Shop — Final Revision #3
-- Run ONCE in Supabase → SQL Editor (after revision_redemo_migration.sql and
-- revision_final2_migration.sql). Safe to re-run.
--
-- Back orders: "kulang na order" goes straight to back orders, with the date
-- the missing item is expected.
--   source            CUSTOMER (customer ordered more than stock) | SUPPLIER (PO delivered short)
--   expected_date     when the missing item is expected to be available
--   purchase_order_id PO that delivered short (SUPPLIER back orders)
--   supplier_name     supplier that still owes the items
--   member_id         member who placed the back order (shows in their account)
--   sale_id           related sale, if any
--
-- Bad orders: manual "Add Bad Order" (items found damaged in the store) uses the
-- existing bad_orders table (no PO) and a new status WRITTEN_OFF — no change needed.
-- ==============================================================================

ALTER TABLE public.back_orders
  ADD COLUMN IF NOT EXISTS customer_contact text,
  ADD COLUMN IF NOT EXISTS source text DEFAULT 'CUSTOMER',
  ADD COLUMN IF NOT EXISTS expected_date date,
  ADD COLUMN IF NOT EXISTS purchase_order_id text,
  ADD COLUMN IF NOT EXISTS supplier_name text,
  ADD COLUMN IF NOT EXISTS member_id text,
  ADD COLUMN IF NOT EXISTS sale_id text;

-- Supplier back orders have no customer
ALTER TABLE public.back_orders ALTER COLUMN customer_name DROP NOT NULL;

-- Allow CANCELLED (PO closed short)
ALTER TABLE public.back_orders DROP CONSTRAINT IF EXISTS back_orders_status_check;
ALTER TABLE public.back_orders
  ADD CONSTRAINT back_orders_status_check
  CHECK (status = ANY (ARRAY['PENDING'::text, 'NOTIFIED'::text, 'FULFILLED'::text, 'CANCELLED'::text]));

UPDATE public.back_orders SET source = 'CUSTOMER' WHERE source IS NULL;

ALTER TABLE public.back_orders DISABLE ROW LEVEL SECURITY;
