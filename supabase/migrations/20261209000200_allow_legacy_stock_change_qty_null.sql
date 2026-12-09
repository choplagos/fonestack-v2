-- Older stock_movements tables may require change_qty, which the current
-- stock trigger does not write; delta is the current movement quantity field.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'stock_movements'
      AND column_name = 'change_qty'
      AND is_nullable = 'NO'
  ) THEN
    EXECUTE 'ALTER TABLE public.stock_movements ALTER COLUMN change_qty DROP NOT NULL';
  END IF;
END;
$$;
