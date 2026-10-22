// Базовый адрес сайта (без слэша в конце). Задаётся через NEXT_PUBLIC_SITE_URL.
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://ewlgroup.ru").replace(/\/+$/, "");
