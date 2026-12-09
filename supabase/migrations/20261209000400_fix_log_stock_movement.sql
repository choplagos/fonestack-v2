begin;

create or replace function public.log_stock_movement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_before  integer;
  v_after   integer;
  v_reason  text;
  v_invoice uuid;
begin
  v_before := case when tg_op = 'INSERT' then 0 else coalesce(old.stock_quantity, 0) end;
  v_after  := coalesce(new.stock_quantity, 0);

  if v_after = v_before then
    return new;
  end if;

  v_reason := coalesce(nullif(current_setting('app.stock_reason', true), ''), 'adjustment');
  if v_reason not in ('sale','restock','adjustment','return','invoice') then
    v_reason := 'adjustment';
  end if;

  begin
    v_invoice := nullif(current_setting('app.invoice_id', true), '')::uuid;
  exception when others then
    v_invoice := null;
  end;

  insert into public.stock_movements
    (product_id, change_qty, qty_before, qty_after,
     old_qty, new_qty, delta,
     reason, invoice_id, actor_email)
  values
    (new.id, v_after - v_before, v_before, v_after,
     v_before, v_after, v_after - v_before,
     v_reason, v_invoice,
     nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email');

  return new;
end $$;

drop trigger if exists trg_normalize_stock_reason on public.stock_movements;
drop function if exists public.normalize_stock_reason();
drop trigger if exists trg_set_stock_movement_qtys on public.stock_movements;
drop function if exists public.set_stock_movement_qtys();
drop trigger if exists trg_debug_stock_reason on public.stock_movements;
drop function if exists public.debug_stock_reason();

commit;
