-- The current stock trigger writes old_qty and new_qty, not legacy snapshot aliases.
DO $$
DECLARE
  v_column text;
BEGIN
  FOREACH v_column IN ARRAY ARRAY['qty_before', 'qty_after']
  LOOP
    IF EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'stock_movements'
        AND column_name = v_column
        AND is_nullable = 'NO'
    ) THEN
      EXECUTE format(
        'ALTER TABLE public.stock_movements ALTER COLUMN %I DROP NOT NULL',
        v_column
      );
    END IF;
  END LOOP;
END;
$$;
