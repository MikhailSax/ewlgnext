# EWLG — International Logistics

Сайт международной логистической компании EWLG.
Доставка в Россию, страны СНГ, Европу и ОАЭ. Главное направление закупок — Китай.

## Услуги (7)
Автомобильные · Авиа · Морские · Железнодорожные перевозки · Таможенное оформление · Консолидация и склад · Агентские и финансовые услуги.

## Структура сайта

```
/                      Главная: герой, преимущества, услуги, направления,
                       процесс (6 шагов), о компании, FAQ, форма заявки
/services              Страница всех услуг + «Почему наши услуги выгодны»
/services/[mode]       Страница услуги (7 шт): преимущества, процесс, факты, FAQ
/incoterms             Справочник Incoterms (11 условий поставки)
/api/application       Приём заявок (POST)
```

## Стек
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS, кастомная палитра (brand-зелёный #167E47 из логотипа + чёрный)
- Шрифты: Manrope (заголовки), Inter (текст), JetBrains Mono (моно) — Google Fonts

## Запуск
```bash
npm install
npm run dev
```
http://localhost:3000

## Контент
Все тексты — в `lib/`:
- `lib/services.ts` — 7 услуг: описания, преимущества, процесс, факты, FAQ
- `lib/content.ts` — главная: ключевые преимущества, процесс, FAQ
- `lib/incoterms.ts` — условия поставки Incoterms

Чтобы поменять текст услуги — правишь объект в `lib/services.ts`, страница обновится автоматически.

## Заявки
Форма → `POST /api/application` (name, phone, comment, consent, requestId, captchaToken).
Обработчик проверяет капчу и поля, затем параллельно отправляет заявку на почту (SMTP)
и в EWLG ERP (раздел «Сделки»: клиент, сделка и задача на звонок). Код — `app/api/application/route.ts`,
передача в ERP — `lib/erp.ts`.

Форма ошибается, только если ни один настроенный канал не принял заявку; повтор уходит
с тем же `requestId`, и ERP не создаёт дубль сделки.

### Переменные окружения (Vercel → Settings → Environment Variables, без `NEXT_PUBLIC_`)
| Переменная | Значение |
| --- | --- |
| `EWLG_ERP_LEADS_URL` | `https://<адрес ERP>/api/integrations/website/leads` (только HTTPS; `http://localhost` — для локальной проверки) |
| `EWLG_WEBSITE_CLIENT_SECRET` | Тот же секрет, что в ERP (`openssl rand -hex 32`) |
| `SMTP_USER`, `SMTP_PASS`, `MAIL_TO` | Почта Яндекса для уведомлений |
| `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Капча Cloudflare Turnstile |

Если `EWLG_ERP_LEADS_URL` или секрет не заданы, заявки уходят только на почту.
Настройка на стороне ERP — `docs/WEBSITE-LEADS-RU.md` в поставке ERP.

## Контакты компании
- Telegram: @EWLG_ClientBot
- WeChat: KSN990903
- Email: sales@ewlgroup.ru

## Цифры (с сайта)
3 года на рынке · 50 000 тонн доставленных грузов · 500+ клиентов

## Шрифт
Меняется в 2 местах: `app/globals.css` (строка 1, импорт) и `tailwind.config.ts` (поле `display`).
Блок `.font-display` в globals.css настроен под гротеск (гасит италик, ставит жирность) — для serif-шрифта его нужно убрать.

## Баннеры (фото)
Сейчас абстрактные SVG-композиции. Места под реальные фото:
- Главная: `components/Hero.tsx` → `BannerStrip`
- Услуги: `components/ServiceHero.tsx` → `ServiceBanner`
Положить файлы в `public/banners/`, заменить SVG на `<Image>`.
