import { NextResponse } from "next/server";

type ReservationBody = {
    name?: unknown;
    email?: unknown;
    phone?: unknown;
    date?: unknown;
    time?: unknown;
    guests?: unknown;
    space?: unknown;
    message?: unknown;
    consent?: unknown;
    website?: unknown;
};

const clean = (value: unknown, maxLength: number) =>
    typeof value === "string" ? value.trim().slice(0, maxLength) : "";

const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (character) => {
        const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };
        return entities[character];
    });

const emailIsValid = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const dateIsValid = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const timeIsValid = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export async function POST(request: Request) {
    let body: ReservationBody;
    try {
        body = (await request.json()) as ReservationBody;
    } catch {
        return NextResponse.json({ message: "Não foi possível ler os dados enviados." }, { status: 400 });
    }

    // Bots que preencherem o campo invisível recebem resposta neutra, sem disparar e-mail.
    if (clean(body.website, 200)) {
        return NextResponse.json({ message: "Solicitação recebida." });
    }

    const name = clean(body.name, 120).replace(/[\r\n\t]+/g, " ");
    const email = clean(body.email, 254).toLowerCase();
    const phone = clean(body.phone, 30);
    const date = clean(body.date, 10);
    const time = clean(body.time, 5);
    const guests = Number(body.guests);
    const space = clean(body.space, 80) || "Não informado";
    const message = clean(body.message, 1500) || "Nenhuma observação.";
    const subjectName = name.replace(/[\r\n]+/g, " ");

    if (
        name.length < 2 ||
        !emailIsValid(email) ||
        phone.replace(/\D/g, "").length < 10 ||
        !dateIsValid(date) ||
        !timeIsValid(time) ||
        !Number.isInteger(guests) ||
        guests < 1 ||
        guests > 20 ||
        body.consent !== true
    ) {
        return NextResponse.json(
            { message: "Confira os campos obrigatórios e tente novamente." },
            { status: 400 },
        );
    }

    const apiKey = process.env.RESEND_API_KEY;
    const destination = process.env.RESERVATION_NOTIFICATION_EMAIL;
    const sender = process.env.RESERVATION_FROM_EMAIL;

    if (!apiKey || !destination || !sender) {
        console.error("[reservas] Configure RESEND_API_KEY, RESERVATION_NOTIFICATION_EMAIL e RESERVATION_FROM_EMAIL.");
        return NextResponse.json(
            { message: "O formulário ainda não está configurado para receber solicitações. Entre em contato pelo WhatsApp." },
            { status: 503 },
        );
    }

    const safe = {
        name: escapeHtml(name),
        email: escapeHtml(email),
        phone: escapeHtml(phone),
        date: escapeHtml(date),
        time: escapeHtml(time),
        guests: String(guests),
        space: escapeHtml(space),
        message: escapeHtml(message).replace(/\n/g, "<br />"),
    };

    try {
        const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                from: sender,
                to: [destination],
                reply_to: email,
                subject: `Nova solicitação de reserva — ${subjectName}`,
                html: `
                    <div style="font-family:Arial,sans-serif;color:#2D0B04;line-height:1.6">
                      <h1 style="font-size:22px">Nova solicitação de reserva</h1>
                      <p>Uma nova pessoa preencheu o formulário do site Zênite Rooftop.</p>
                      <table style="border-collapse:collapse;width:100%;max-width:620px">
                        <tr><td style="padding:8px;border-bottom:1px solid #ddd"><strong>Nome</strong></td><td style="padding:8px;border-bottom:1px solid #ddd">${safe.name}</td></tr>
                        <tr><td style="padding:8px;border-bottom:1px solid #ddd"><strong>E-mail</strong></td><td style="padding:8px;border-bottom:1px solid #ddd">${safe.email}</td></tr>
                        <tr><td style="padding:8px;border-bottom:1px solid #ddd"><strong>Telefone</strong></td><td style="padding:8px;border-bottom:1px solid #ddd">${safe.phone}</td></tr>
                        <tr><td style="padding:8px;border-bottom:1px solid #ddd"><strong>Data</strong></td><td style="padding:8px;border-bottom:1px solid #ddd">${safe.date}</td></tr>
                        <tr><td style="padding:8px;border-bottom:1px solid #ddd"><strong>Horário</strong></td><td style="padding:8px;border-bottom:1px solid #ddd">${safe.time}</td></tr>
                        <tr><td style="padding:8px;border-bottom:1px solid #ddd"><strong>Pessoas</strong></td><td style="padding:8px;border-bottom:1px solid #ddd">${safe.guests}</td></tr>
                        <tr><td style="padding:8px;border-bottom:1px solid #ddd"><strong>Espaço</strong></td><td style="padding:8px;border-bottom:1px solid #ddd">${safe.space}</td></tr>
                      </table>
                      <h2 style="font-size:16px;margin-top:24px">Observações</h2>
                      <p>${safe.message}</p>
                    </div>
                `,
            }),
            cache: "no-store",
        });

        if (!response.ok) {
            const details = await response.text().catch(() => "");
            console.error("[reservas] Falha ao enviar e-mail pelo Resend:", response.status, details);
            return NextResponse.json(
                { message: "Não foi possível enviar sua solicitação agora. Tente novamente ou entre em contato pelo WhatsApp." },
                { status: 502 },
            );
        }

        return NextResponse.json({ message: "Solicitação enviada com sucesso." });
    } catch (error) {
        console.error("[reservas] Erro de comunicação com o serviço de e-mail:", error);
        return NextResponse.json(
            { message: "Não foi possível enviar sua solicitação agora. Tente novamente em instantes." },
            { status: 502 },
        );
    }
}
