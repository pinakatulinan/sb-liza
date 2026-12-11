-- ════════════════════════════════════════════════════════════════
--  Inventory and sales tracking
--  Run AFTER schema.sql: Supabase → SQL Editor → New query → paste → Run.
--  Safe to run more than once.
-- ════════════════════════════════════════════════════════════════

-- How many are on hand. Empty (null) = not counted yet, so it can always be ordered.
alter table public.products add column if not exists stock int check (stock >= 0);

-- When an order became a finished sale.
alter table public.orders add column if not exists completed_at timestamptz;
update public.orders set completed_at = created_at
where status = 'completed' and completed_at is null;

-- Whether this line was subtracted from the stock, so cancelling puts back
-- only what was really taken.
alter table public.order_items add column if not exists stock_taken boolean not null default false;

-- ── Every order line takes its items out of stock ──────────────
-- If there isn't enough, "stock >= 0" fails and the order is refused.
create or replace function public.take_stock()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update products set stock = stock - new.quantity
  where id = new.product_id and stock is not null;
  new.stock_taken := found;
  return new;
end; $$;

drop trigger if exists order_items_take_stock on public.order_items;
create trigger order_items_take_stock before insert on public.order_items
for each row execute function public.take_stock();

-- ── Cancelling puts items back; un-cancelling takes them again ─
create or replace function public.order_status_changed()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'cancelled' or old.status = 'cancelled' then
    update products p
    set stock = p.stock + case when new.status = 'cancelled' then i.qty else -i.qty end
    from (
      select product_id, sum(quantity)::int as qty
      from order_items where order_id = new.id and stock_taken
      group by product_id
    ) i
    where p.id = i.product_id and p.stock is not null;
  end if;
  new.completed_at := case when new.status = 'completed' then now() end;
  return new;
end; $$;

drop trigger if exists orders_status_changed on public.orders;
create trigger orders_status_changed before update of status on public.orders
for each row when (old.status is distinct from new.status)
execute function public.order_status_changed();

-- ── New stock arrived ──────────────────────────────────────────
create or replace function public.add_stock(p_id uuid, p_qty int)
returns int language plpgsql security definer set search_path = public as $$
declare total int;
begin
  if not is_admin() then raise exception 'not allowed'; end if;
  if p_qty is null or p_qty < 1 or p_qty > 100000 then raise exception 'bad quantity'; end if;
  update products set stock = coalesce(stock, 0) + p_qty where id = p_id returning stock into total;
  return total;
end; $$;

-- ── Let customers pay with Maya ──
alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check
  check (payment_method in ('cod','gcash','maya'));

-- ── A sale made outside the website (in person, Messenger, …) ──
-- p_items: [{"id": "<product id>", "quantity": 2}, …]
create or replace function public.record_sale(p_items jsonb, p_payment text, p_customer text default '')
returns text language plpgsql security definer set search_path = public as $$
declare
  o_id uuid;
  o_code text := 'SALE-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  item record;
  prod products%rowtype;
  amount numeric(10,2) := 0;
begin
  if not is_admin() then raise exception 'not allowed'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'no items';
  end if;

  insert into orders (code, customer_name, phone, delivery_method, payment_method, status, completed_at, subtotal, total)
  values (o_code, coalesce(nullif(trim(p_customer), ''), 'Walk-in customer'), '', 'pickup', p_payment, 'completed', now(), 0, 0)
  returning id into o_id;

  for item in select * from jsonb_to_recordset(p_items) as x(id uuid, quantity int) loop
    select * into prod from products where id = item.id;
    if not found then raise exception 'unknown product'; end if;
    insert into order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
    values (o_id, prod.id, prod.name, prod.price, item.quantity, prod.price * item.quantity);
    amount := amount + prod.price * item.quantity;
  end loop;

  update orders set subtotal = amount, total = amount where id = o_id;
  return o_code;
end; $$;

revoke execute on function public.add_stock(uuid, int) from public, anon;
revoke execute on function public.record_sale(jsonb, text, text) from public, anon;
grant execute on function public.add_stock(uuid, int) to authenticated;
grant execute on function public.record_sale(jsonb, text, text) to authenticated;

notify pgrst, 'reload schema';

select 'Inventory is ready' as result;
