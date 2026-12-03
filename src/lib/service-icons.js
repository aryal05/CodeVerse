import { Code2, Smartphone, Palette, ShoppingBag, Server, Rocket } from 'lucide-react';

export function getServiceIcon(icon, title = '') {
  const key = String(icon || '').toLowerCase().replace(/[^a-z]/g, '');
  const icons = { code: Code2, code2: Code2, smartphone: Smartphone, palette: Palette, shoppingbag: ShoppingBag, shoppingcart: ShoppingBag, server: Server, database: Server, rocket: Rocket, sparkles: Rocket };
  if (icons[key]) return icons[key];
  if (/commerce|shop|store/i.test(title)) return ShoppingBag;
  if (/design|brand|ui.?ux/i.test(title)) return Palette;
  if (/mobile|android|ios/i.test(title)) return Smartphone;
  return Code2;
}
