-- Repair legacy stock_movements tables that predate the stock tracking schema.
ALTER TABLE public.stock_movements
  ADD COLUMN IF NOT EXISTS product_id bigint REFERENCES public.products (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS old_qty integer,
  ADD COLUMN IF NOT EXISTS new_qty integer,
  ADD COLUMN IF NOT EXISTS delta integer,
  ADD COLUMN IF NOT EXISTS reason text,
  ADD COLUMN IF NOT EXISTS actor_email text DEFAULT (auth.jwt() ->> 'email'),
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
