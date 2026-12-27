-- Demo prices are not verified selling prices. Keep them off customer-facing pages.
-- Vehicle records marked sample_price are rendered as Request a quote by the app.
UPDATE public.vehicles
SET price_type = 'quote'
WHERE sample_price = true;

-- New estate listings default to USD. Existing property currency values are preserved.
ALTER TABLE public.properties ALTER COLUMN currency SET DEFAULT 'USD';

-- Remove old local-city labels from public-facing stock and property records.
UPDATE public.vehicles
SET location = 'Global'
WHERE position('n' || 'igeria' in lower(location)) > 0
   OR position('la' || 'gos' in lower(location)) > 0
   OR position('ab' || 'uja' in lower(location)) > 0;

UPDATE public.properties
SET location = 'Location available on request'
WHERE position('n' || 'igeria' in lower(location)) > 0
   OR position('la' || 'gos' in lower(location)) > 0
   OR position('ab' || 'uja' in lower(location)) > 0;

UPDATE public.viewing_requests
SET location = 'SPACEX Showroom'
WHERE position('n' || 'igeria' in lower(location)) > 0
   OR position('la' || 'gos' in lower(location)) > 0
   OR position('ab' || 'uja' in lower(location)) > 0;

DELETE FROM public.vehicles WHERE slug = 'vintage-chrome-coupe-1972';

-- Normalize the display name to the model/trim. The manufacturer is shown separately.
UPDATE public.vehicles
SET name = CASE slug
  WHEN 'mercedes-amg-gt53-2020' THEN 'AMG GT 53 4-Door Coupe'
  WHEN 'mercedes-g63-2023' THEN 'G 63'
  WHEN 'bmw-m4-competition-2022' THEN 'M4 Competition'
  WHEN 'porsche-911-carrera-2021' THEN '911 Carrera S'
  WHEN 'audi-r8-v10-2020' THEN 'R8 V10 Performance'
  WHEN 'lexus-is500-2022' THEN 'IS 500 F SPORT Performance'
  WHEN 'range-rover-autobiography-2023' THEN 'Range Rover Autobiography'
  WHEN 'rolls-royce-ghost-2021' THEN 'Ghost'
  WHEN 'tesla-model-s-plaid-2023' THEN 'Model S Plaid'
  WHEN 'tesla-model-3-performance-2023' THEN 'Model 3 Performance'
  WHEN 'tesla-model-x-plaid-2022' THEN 'Model X Plaid'
  WHEN 'tesla-model-y-long-range-2023' THEN 'Model Y Long Range'
  WHEN 'porsche-taycan-turbo-s-2022' THEN 'Taycan Turbo S'
  WHEN 'ducati-panigale-v4s-2023' THEN 'Panigale V4 S'
  WHEN 'kawasaki-ninja-zx10r-2022' THEN 'Ninja ZX-10R'
  WHEN 'bmw-r1250gs-adventure-2023' THEN 'R 1250 GS Adventure'
  WHEN 'zero-srs-electric-2023' THEN 'SR/S'
  WHEN 'ford-f150-raptor-2022' THEN 'F-150 Raptor'
  WHEN 'toyota-land-cruiser-79-2021' THEN 'Land Cruiser 79 Series Pickup'
  WHEN 'tesla-cybertruck-cyberbeast-2024' THEN 'Cybertruck Cyberbeast'
  WHEN 'tesla-cybertruck-awd-2024' THEN 'Cybertruck All-Wheel Drive'
  WHEN 'toyota-land-cruiser-300-2023' THEN 'Land Cruiser 300 GXR'
  WHEN 'bmw-x5-xdrive40i-2022' THEN 'X5 xDrive40i'
  WHEN 'range-rover-sport-hse-2022' THEN 'Range Rover Sport HSE'
  WHEN 'ford-mustang-dark-horse-2024' THEN 'Mustang Dark Horse'
  WHEN 'toyota-gr-supra-2023' THEN 'GR Supra'
  WHEN 'lamborghini-huracan-evo-2022' THEN 'Huracán EVO'
  WHEN 'lamborghini-aventador-s-2021' THEN 'Aventador S'
  WHEN 'toyota-hilux-gr-sport-2023' THEN 'Hilux GR Sport'
  WHEN 'ram-1500-laramie-2022' THEN '1500 Laramie'
  WHEN 'freightliner-cascadia-2021' THEN 'Cascadia'
  WHEN 'volvo-fh-2022' THEN 'FH 500'
  WHEN 'mercedes-sprinter-2023' THEN 'Sprinter 519'
  WHEN 'ford-mustang-fastback-1966' THEN 'Mustang Fastback'
  WHEN 'mercedes-tourismo-2022' THEN 'Tourismo 16'
  ELSE name
END
WHERE slug IN (
  'mercedes-amg-gt53-2020','mercedes-g63-2023','bmw-m4-competition-2022',
  'porsche-911-carrera-2021','audi-r8-v10-2020','lexus-is500-2022',
  'range-rover-autobiography-2023','rolls-royce-ghost-2021','tesla-model-s-plaid-2023',
  'tesla-model-3-performance-2023','tesla-model-x-plaid-2022','tesla-model-y-long-range-2023',
  'porsche-taycan-turbo-s-2022','ducati-panigale-v4s-2023','kawasaki-ninja-zx10r-2022',
  'bmw-r1250gs-adventure-2023','zero-srs-electric-2023','ford-f150-raptor-2022',
  'toyota-land-cruiser-79-2021','tesla-cybertruck-cyberbeast-2024','tesla-cybertruck-awd-2024',
  'toyota-land-cruiser-300-2023','bmw-x5-xdrive40i-2022','range-rover-sport-hse-2022',
  'ford-mustang-dark-horse-2024','toyota-gr-supra-2023','lamborghini-huracan-evo-2022',
  'lamborghini-aventador-s-2021','toyota-hilux-gr-sport-2023','ram-1500-laramie-2022',
  'freightliner-cascadia-2021','volvo-fh-2022','mercedes-sprinter-2023',
  'ford-mustang-fastback-1966','mercedes-tourismo-2022'
);

-- Use the manufacturer name for the Range Rover vehicle family.
UPDATE public.vehicles
SET manufacturer = 'Land Rover'
WHERE manufacturer = 'Range Rover';
