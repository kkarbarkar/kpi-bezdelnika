// Декоративные 3D-иконки метрик (Microsoft Fluent Emoji 3D, MIT) — DESIGN.md → metric-icon.
// Иконка выбирается по id стартовой метрики и в localStorage не хранится; свои метрики — 📌.
const ICONS = {
  fridge: 'ice_3d.png', // 🧊 Открыла холодильник
  sigh: 'face_exhaling_3d.png', // 😮‍💨 Вздохнула
  wall: 'brick_3d.png', // 🧱 Посмотрела в стену
  'five-more': 'alarm_clock_3d.png', // ⏰ Ещё 5 минут
  phone: 'mobile_phone_3d.png', // 📱 Проверила телефон без причины
};

import { assetUrl } from './assets.js';

const CUSTOM_ICON = 'pushpin_3d.png'; // 📌

export function metricIconSrc(metricId) {
  return assetUrl(`emoji/${ICONS[metricId] ?? CUSTOM_ICON}`);
}
