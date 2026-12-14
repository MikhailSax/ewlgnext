// Передача заявок с сайта в EWLG ERP (раздел «Сделки»).
// Только для серверного кода: использует секрет EWLG_WEBSITE_CLIENT_SECRET.
// Протокол: POST /api/integrations/website/token → JWT на 5 минут,
// затем POST /api/integrations/website/leads с Authorization: Bearer <JWT>.
// Повтор с тем же requestId не создаёт дубль — ERP вернёт ту же сделку.

const CLIENT_ID = "ewlgroup-website";
const LEADS_PATH = "/api/integrations/website/leads";
const TOKEN_PATH = "/api/integrations/website/token";
const TIMEOUT_MS = 4000;
// Сетевая ошибка (0) и временные ответы сервера — можно повторить один раз.
const TRANSIENT = new Set([0, 408, 502, 503, 504]);

export const REQUEST_ID_RE = /^[A-Za-z0-9_.:-]{8,128}$/;

export type ErpLead = {
    requestId: string;
    name: string;
    phone: string;
    comment: string;
    consent: true;
};

export type ErpReceipt = { ok: true; request_id: string; deal_id: number };

/** Настроена ли передача в ERP (если нет — сайт работает только с почтой). */
export function erpConfigured(): boolean {
    return !!(process.env.EWLG_ERP_LEADS_URL && process.env.EWLG_WEBSITE_CLIENT_SECRET);
}

async function postJson(
    url: URL,
    body: string,
    bearer?: string
): Promise<{ status: number; data?: any }> {
    const headers: Record<string, string> = {"Content-Type": "application/json"};
    if (bearer) headers.Authorization = "Bearer " + bearer;
    try {
        const res = await fetch(url, {
            method: "POST",
            redirect: "error",
            cache: "no-store",
            signal: AbortSignal.timeout(TIMEOUT_MS),
            headers,
            body,
        });
        if (res.ok) return {status: res.status, data: await res.json()};
        await res.body?.cancel();
        return {status: res.status};
    } catch {
        return {status: 0};
    }
}

function leadsEndpoint(): URL {
    const raw = process.env.EWLG_ERP_LEADS_URL || "";
    let url: URL;
    try {
        url = new URL(raw);
    } catch {
        throw new Error("EWLG_ERP_LEADS_URL: некорректный адрес");
    }
    // http:// разрешён только для локальной проверки с ERP на этом же компьютере.
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    const httpsOk = url.protocol === "https:" || (url.protocol === "http:" && local);
    if (!httpsOk || url.username || url.password || url.pathname !== LEADS_PATH || url.search || url.hash)
        throw new Error("EWLG_ERP_LEADS_URL: нужен HTTPS-адрес вида https://erp.example.ru" + LEADS_PATH);
    return url;
}

/** Передаёт проверенную заявку в ERP. Бросает ошибку, если ERP не подтвердила приём. */
export async function forwardToErp(lead: ErpLead): Promise<ErpReceipt> {
    if (lead.consent !== true || !REQUEST_ID_RE.test(lead.requestId))
        throw new Error("Требуются согласие и идентификатор заявки");
    const secret = process.env.EWLG_WEBSITE_CLIENT_SECRET || "";
    if (!/^[!-~]{32,}$/.test(secret)) throw new Error("EWLG_WEBSITE_CLIENT_SECRET не задан или короче 32 символов");
    const endpoint = leadsEndpoint();
    const tokenUrl = new URL(TOKEN_PATH, endpoint);

    const body = JSON.stringify({
        request_id: lead.requestId,
        name: lead.name,
        phone: lead.phone,
        comment: lead.comment,
        consent: true,
        page_url: "https://ewlgroup.ru/",
    });

    let token: string | undefined;
    for (let attempt = 0; attempt < 2; attempt++) {
        if (!token) {
            const grant = await postJson(
                tokenUrl,
                JSON.stringify({client_id: CLIENT_ID, client_secret: secret})
            );
            if (attempt === 0 && TRANSIENT.has(grant.status)) continue;
            const g = grant.data;
            if (
                g?.token_type !== "Bearer" ||
                typeof g.access_token !== "string" ||
                !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(g.access_token)
            )
                throw new Error(`ERP не выдала токен доступа (HTTP ${grant.status || "нет ответа"})`);
            token = g.access_token as string;
        }

        const {status, data} = await postJson(endpoint, body, token);
        if (
            data?.ok === true &&
            data.request_id === lead.requestId &&
            Number.isSafeInteger(data.deal_id) &&
            data.deal_id > 0
        )
            return data as ErpReceipt;
        // Токен мог истечь — получим новый и повторим.
        if (attempt === 0 && status === 401) {
            token = undefined;
            continue;
        }
        if (attempt === 0 && TRANSIENT.has(status)) continue;
        throw new Error(`ERP не подтвердила приём заявки (HTTP ${status || "нет ответа"})`);
    }
    throw new Error("ERP не подтвердила приём заявки");
}
