// Формирует путь к файлу из public/ с учётом base-пути сборки (например, /kpi-bezdelnika/ на GitHub Pages).
export function assetUrl(relativePath) {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}
