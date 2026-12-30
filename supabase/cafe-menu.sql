-- TSS Café Menu (Powered by Kelvida Catering Services)
-- Extracted verbatim from the official TSS Café Menu PDF on Google Drive.
-- Safe to run once; clears previous placeholder cafe items first if uncommented.

-- Optional: uncomment the next two lines if you want to wipe old sample menu items first.
-- delete from public.cafe_items;
-- delete from public.cafe_categories;

do $$
declare
  c_tue uuid;
  c_thu uuid;
  c_wkd uuid;
  c_main uuid;
  c_soup uuid;
  c_prot uuid;
  c_ext uuid;
  c_snk uuid;
  c_drk uuid;
begin
  -- Complimentary Menu Categories
  insert into public.cafe_categories (name, sort_order) values ('Complimentary: Tue–Wed', 1) returning id into c_tue;
  insert into public.cafe_categories (name, sort_order) values ('Complimentary: Thu–Fri', 2) returning id into c_thu;
  insert into public.cafe_categories (name, sort_order) values ('Complimentary: Weekends', 3) returning id into c_wkd;

  -- Kelvida Kitchen Menu Categories (Prices in kobo; bulk order 4–6 min servings)
  insert into public.cafe_categories (name, sort_order) values ('African Main Dishes', 4) returning id into c_main;
  insert into public.cafe_categories (name, sort_order) values ('Nigerian Soups', 5) returning id into c_soup;
  insert into public.cafe_categories (name, sort_order) values ('Proteins', 6) returning id into c_prot;
  insert into public.cafe_categories (name, sort_order) values ('Extras', 7) returning id into c_ext;
  insert into public.cafe_categories (name, sort_order) values ('Snacks', 8) returning id into c_snk;
  insert into public.cafe_categories (name, sort_order) values ('Drinks', 9) returning id into c_drk;

  -- Tuesday–Wednesday (Complimentary)
  insert into public.cafe_items (category_id, name, description, price_kobo, available, sort_order) values
    (c_tue, 'TSS Coffee & Toast / Pancake', 'Complimentary menu (Tue–Wed)', null, true, 1),
    (c_tue, 'Hot Chocolate & Cookies', 'Complimentary menu (Tue–Wed)', null, true, 2),
    (c_tue, 'TSS Coconut Rice & Beef', 'Complimentary menu (Tue–Wed)', null, true, 3),
    (c_tue, 'TSS Noodles, Fish, Egg', 'Complimentary menu (Tue–Wed)', null, true, 4),
    (c_tue, 'Watermelon Smoothies', 'Complimentary menu (Tue–Wed)', null, true, 5),
    (c_tue, 'TSS Lemon Mint Refresher', 'Complimentary menu (Tue–Wed)', null, true, 6),
    (c_tue, 'Water', 'Complimentary menu (Tue–Wed)', null, true, 7);

  -- Thursday–Friday (Complimentary)
  insert into public.cafe_items (category_id, name, description, price_kobo, available, sort_order) values
    (c_thu, 'TSS Coffee & Toast / Pancake', 'Complimentary menu (Thu–Fri)', null, true, 1),
    (c_thu, 'TSS Potatoes and Egg Sauce', 'Complimentary menu (Thu–Fri)', null, true, 2),
    (c_thu, 'TSS Fried Rice & Chicken Wings', 'Complimentary menu (Thu–Fri)', null, true, 3),
    (c_thu, 'TSS Special Pasta & Egg', 'Complimentary menu (Thu–Fri)', null, true, 4),
    (c_thu, 'TSS Mojito Iced Tea', 'Complimentary menu (Thu–Fri)', null, true, 5),
    (c_thu, 'TSS Zobo', 'Complimentary menu (Thu–Fri)', null, true, 6),
    (c_thu, 'Water', 'Complimentary menu (Thu–Fri)', null, true, 7);

  -- Weekends (Complimentary)
  insert into public.cafe_items (category_id, name, description, price_kobo, available, sort_order) values
    (c_wkd, 'TSS Akara and Custard', 'Complimentary menu (Weekends)', null, true, 1),
    (c_wkd, 'TSS Grilled Chicken & Garri', 'Complimentary menu (Weekends)', null, true, 2),
    (c_wkd, 'TSS Noodles, Fish, Egg', 'Complimentary menu (Weekends)', null, true, 3),
    (c_wkd, 'TSS Salad', 'Complimentary menu (Weekends)', null, true, 4),
    (c_wkd, 'Watermelon Smoothies', 'Complimentary menu (Weekends)', null, true, 5),
    (c_wkd, 'TSS Lemon Mint Refresher', 'Complimentary menu (Weekends)', null, true, 6),
    (c_wkd, 'Water', 'Complimentary menu (Weekends)', null, true, 7);

  -- African Main Dishes (Kelvida Kitchen)
  insert into public.cafe_items (category_id, name, description, price_kobo, available, sort_order) values
    (c_main, 'Ofada Rice, Sauce & Chicken', 'Kelvida Kitchen · Bulk order 4–6 minimum servings', 850000, true, 1),
    (c_main, 'Jollof Rice & Chicken', 'Kelvida Kitchen · Bulk order 4–6 minimum servings', 700000, true, 2),
    (c_main, 'Fried Yam & Garnished Egg', 'Kelvida Kitchen · Bulk order 4–6 minimum servings', 550000, true, 3),
    (c_main, 'Special Fried Rice & Chicken', 'Kelvida Kitchen · Bulk order 4–6 minimum servings', 750000, true, 4),
    (c_main, 'Stir Fried Pasta & Chicken Wings', 'Kelvida Kitchen · Bulk order 4–6 minimum servings', 600000, true, 5);

  -- Nigerian Soups
  insert into public.cafe_items (category_id, name, description, price_kobo, available, sort_order) values
    (c_soup, 'Oha Soup', 'Kelvida Kitchen', 1500000, true, 1),
    (c_soup, 'Egusi Soup', 'Kelvida Kitchen', 1500000, true, 2),
    (c_soup, 'Ogbono Soup', 'Kelvida Kitchen', 1800000, true, 3),
    (c_soup, 'Bitterleaf Soup', 'Kelvida Kitchen', 1200000, true, 4),
    (c_soup, 'Efo Riro', 'Kelvida Kitchen', 1500000, true, 5),
    (c_soup, 'Edikang Ikong', 'Kelvida Kitchen', 1500000, true, 6),
    (c_soup, 'Atadindin with Assorted', 'Kelvida Kitchen', 1500000, true, 7);

  -- Proteins
  insert into public.cafe_items (category_id, name, description, price_kobo, available, sort_order) values
    (c_prot, 'Chicken Drum Sticks (6pcs)', 'Kelvida Kitchen', 1300000, true, 1),
    (c_prot, 'Grilled Turkey (6pcs)', 'Kelvida Kitchen', 1400000, true, 2),
    (c_prot, 'Snail (3pcs)', 'Kelvida Kitchen', 900000, true, 3),
    (c_prot, 'Mackerel Fish (4pcs)', 'Kelvida Kitchen', 800000, true, 4),
    (c_prot, 'Cow Tail (6pcs)', 'Kelvida Kitchen', 950000, true, 5),
    (c_prot, 'Spicy Goat Meat (6pcs)', 'Kelvida Kitchen', 1200000, true, 6),
    (c_prot, 'Peppered Beef (10pcs)', 'Kelvida Kitchen', 1200000, true, 7);

  -- Extras
  insert into public.cafe_items (category_id, name, description, price_kobo, available, sort_order) values
    (c_ext, 'Pepper Soup (Fish / Goat Meat / Chicken)', '₦8,000 / ₦12,000 depending on protein', 800000, true, 1),
    (c_ext, 'Plantain', 'Kelvida Kitchen', 200000, true, 2),
    (c_ext, 'Moimoi', 'Kelvida Kitchen', 200000, true, 3),
    (c_ext, 'Beans', 'Kelvida Kitchen', 150000, true, 4),
    (c_ext, 'Coleslaw', 'Kelvida Kitchen', 150000, true, 5),
    (c_ext, 'Fruit Salad', 'Kelvida Kitchen', 400000, true, 6);

  -- Snacks
  insert into public.cafe_items (category_id, name, description, price_kobo, available, sort_order) values
    (c_snk, 'Chinchin', '₦2,000 / ₦8,000', 200000, true, 1),
    (c_snk, 'Plantain Chips', 'Kelvida Kitchen', 1000000, true, 2),
    (c_snk, 'Puffpuff (20pcs)', 'Kelvida Kitchen', 1200000, true, 3),
    (c_snk, 'Plain Vanilla Cake', 'Kelvida Kitchen', 2000000, true, 4),
    (c_snk, 'Meat Pie (4pcs)', 'Kelvida Kitchen', 800000, true, 5);

  -- Drinks
  insert into public.cafe_items (category_id, name, description, price_kobo, available, sort_order) values
    (c_drk, 'Banana Oat Smoothies', 'Kelvida Kitchen', 350000, true, 1),
    (c_drk, 'Zobo', 'Kelvida Kitchen', 250000, true, 2),
    (c_drk, 'Pineapple & Cucumber', 'Kelvida Kitchen', 300000, true, 3),
    (c_drk, 'TSS Chapman', 'Kelvida Kitchen', 300000, true, 4),
    (c_drk, 'Watermelon & Pineapple', 'Kelvida Kitchen', 300000, true, 5),
    (c_drk, 'Lemon Mint Refresher', 'Kelvida Kitchen', 300000, true, 6),
    (c_drk, 'Water', 'Kelvida Kitchen', 30000, true, 7);
end $$;
