
"use client";

import {
    createContext,
    type FormEvent,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";

type ReservationContextValue = {
    openReservation: (space?: string) => void;
};

type ReservationFields = {
    name: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    guests: string;
    space: string;
    message: string;
    consent: boolean;
};

const EMPTY_FIELDS: ReservationFields = {
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    guests: "2",
    space: "",
    message: "",
    consent: false,
};

const SPACE_OPTIONS = [
    "Bar",
    "Terraço Open Air",
    "Salão Panorâmico",
    "Eventos Zênite",
    "Ainda não sei",
];
const ReservationContext = createContext<ReservationContextValue | null>(null);

export function useReservation() {
    const context = useContext(ReservationContext);

    if (!context) {
        throw new Error("useReservation deve ser usado dentro de ReservationProvider.");
    }

    return context;
}

function localDateString() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

const fieldClass =
    "mt-1.5 w-full rounded-none border border-[#8a4a1e]/45 bg-[#fffdf2]/90 px-3 py-2.5 text-sm text-[#2D0B04] outline-none transition focus:border-[#2D0B04] focus:ring-1 focus:ring-[#2D0B04]/20 placeholder:text-[#8a4a1e]/60";

const labelClass = "block text-xs uppercase tracking-[0.12em] text-[#5f321a]";

function ReservationModal({
    initialSpace,
    onClose,
}: {
    initialSpace: string;
    onClose: () => void;
}) {
    const [fields, setFields] = useState<ReservationFields>(() => ({
        ...EMPTY_FIELDS,
        space: initialSpace || "",
    }));

    const [website, setWebsite] = useState("");
    const [today] = useState(() => localDateString());
    const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
    const [errorMessage, setErrorMessage] = useState("");
    const isSendingRef = useRef(false);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !isSendingRef.current) {
                onClose();
            }
        };

        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [onClose]);

    const updateField = <K extends keyof ReservationFields>(
        key: K,
        value: ReservationFields[K],
    ) => {
        setFields((current) => ({ ...current, [key]: value }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (status === "sending") return;

        try {
            isSendingRef.current = true;
            setStatus("sending");
            setErrorMessage("");

            // Envia a solicitação para o backend.
            const response = await fetch("/api/reservas", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...fields,
                    website,
                }),
            });

            const result = (await response.json()) as {
                message?: string;
            };

            if (!response.ok) {
                throw new Error(
                    result.message || "Não foi possível enviar sua solicitação.",
                );
            }

            isSendingRef.current = false;
            setStatus("success");

        } catch (error) {
            isSendingRef.current = false;
            setStatus("error");

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Não foi possível enviar agora. Tente novamente em instantes.",
            );
        }
    };
    return (
        <motion.div
            className="fixed inset-0 z-[300] flex items-center justify-center bg-[#160400]/80 p-3 backdrop-blur-sm sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && status !== "sending") {
                    onClose();
                }
            }}
            role="presentation"
        >
            <motion.section
                role="dialog"
                aria-modal="true"
                aria-labelledby="reservation-title"
                className="relative max-h-[92dvh] w-full max-w-[650px] overflow-y-auto border border-[#8a4a1e]/70 bg-[#979258] px-5 py-6 shadow-2xl sm:px-8 sm:py-8"
                initial={{ opacity: 0, y: 22, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.99 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
                <button
                    type="button"
                    onClick={onClose}
                    disabled={status === "sending"}
                    aria-label="Fechar formulário de reserva"
                    className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center border border-[#2D0B04]/30 text-[#2D0B04] transition hover:bg-[#2D0B04] hover:text-[#e3dd8c] disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    >
                        <path d="M5 5L19 19M19 5L5 19" />
                    </svg>
                </button>

                <div className="pr-10">
                    <p className="font-[family-name:var(--font-bebas-neue)] text-xs tracking-[0.24em] text-[#5f321a]">
                        ZÊNITE ROOFTOP
                    </p>

                    <h2
                        id="reservation-title"
                        className="mt-1 font-[family-name:var(--font-bebas-neue)] text-4xl uppercase leading-none text-[#2D0B04] sm:text-5xl"
                    >
                        {status === "success" ? "Solicitação enviada" : "Faça sua reserva"}
                    </h2>

                    <p className="mt-2 max-w-lg text-sm text-[#2D0B04]/80">
                        {status === "success"
                            ? "Recebemos seus dados. Nossa equipe entrará em contato para confirmar a disponibilidade."
                            : "Preencha os dados abaixo. Nossa equipe receberá sua solicitação e retornará para confirmar os detalhes."}
                    </p>
                </div>

                {status === "success" ? (
                    <div className="mt-8 border-t border-[#2D0B04]/25 pt-6">
                        <p className="text-sm text-[#2D0B04]">
                            Obrigado pelo interesse em viver essa experiência com a gente!
                        </p>

                        <button
                            type="button"
                            onClick={onClose}
                            className="mt-6 border border-[#2D0B04] bg-[#2D0B04] px-5 py-2.5 text-xs uppercase tracking-wider text-[#e3dd8c] transition hover:bg-transparent hover:text-[#2D0B04]"
                        >
                            Fechar
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className={labelClass}>
                                Nome completo *
                                <input
                                    className={fieldClass}
                                    name="name"
                                    autoComplete="name"
                                    value={fields.name}
                                    onChange={(event) => updateField("name", event.target.value)}
                                    placeholder="Seu nome"
                                    maxLength={120}
                                    required
                                />
                            </label>

                            <label className={labelClass}>
                                Telefone / WhatsApp *
                                <input
                                    className={fieldClass}
                                    name="phone"
                                    type="tel"
                                    autoComplete="tel"
                                    value={fields.phone}
                                    onChange={(event) => updateField("phone", event.target.value)}
                                    placeholder="(41) 99999-9999"
                                    maxLength={30}
                                    required
                                />
                            </label>
                        </div>

                        <label className={labelClass}>
                            E-mail *
                            <input
                                className={fieldClass}
                                name="email"
                                type="email"
                                autoComplete="email"
                                value={fields.email}
                                onChange={(event) => updateField("email", event.target.value)}
                                placeholder="voce@email.com"
                                maxLength={254}
                                required
                            />
                        </label>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <label className={labelClass}>
                                Data desejada *
                                <input
                                    className={fieldClass}
                                    name="date"
                                    type="date"
                                    min={today || undefined}
                                    value={fields.date}
                                    onChange={(event) => updateField("date", event.target.value)}
                                    required
                                />
                            </label>

                            <label className={labelClass}>
                                Horário *
                                <input
                                    className={fieldClass}
                                    name="time"
                                    type="time"
                                    value={fields.time}
                                    onChange={(event) => updateField("time", event.target.value)}
                                    required
                                />
                            </label>

                            <label className={labelClass}>
                                Pessoas *
                                <select
                                    className={fieldClass}
                                    name="guests"
                                    value={fields.guests}
                                    onChange={(event) => updateField("guests", event.target.value)}
                                    required
                                >
                                    {Array.from({ length: 20 }, (_, index) => String(index + 1)).map(
                                        (number) => (
                                            <option key={number} value={number}>
                                                {number} {number === "1" ? "pessoa" : "pessoas"}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </label>
                        </div>

                        <label className={labelClass}>
                            Espaço de preferência
                            <select
                                className={fieldClass}
                                name="space"
                                value={fields.space}
                                onChange={(event) => updateField("space", event.target.value)}
                            >
                                <option value="">Selecione uma opção</option>
                                {SPACE_OPTIONS.map((space) => (
                                    <option key={space} value={space}>
                                        {space}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className={labelClass}>
                            Observações (opcional)
                            <textarea
                                className={`${fieldClass} min-h-20 resize-y`}
                                name="message"
                                value={fields.message}
                                onChange={(event) => updateField("message", event.target.value)}
                                placeholder="Conte algo que nossa equipe deva saber."
                                maxLength={1500}
                                rows={3}
                            />
                        </label>

                        <label
                            aria-hidden="true"
                            className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
                        >
                            Não preencher
                            <input
                                tabIndex={-1}
                                autoComplete="off"
                                value={website}
                                onChange={(event) => setWebsite(event.target.value)}
                            />
                        </label>

                        <label className="flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-[#2D0B04]/85">
                            <input
                                type="checkbox"
                                checked={fields.consent}
                                onChange={(event) => updateField("consent", event.target.checked)}
                                required
                                className="mt-0.5 accent-[#2D0B04]"
                            />

                            <span>
                                Concordo que meus dados sejam utilizados pela equipe do Zênite Rooftop para
                                tratar esta solicitação. *
                            </span>
                        </label>

                        {status === "error" && (
                            <p
                                role="alert"
                                className="border border-red-900/30 bg-red-950/10 px-3 py-2 text-sm text-red-950"
                            >
                                {errorMessage}
                            </p>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2D0B04]/25 pt-4">
                            <span className="text-[11px] text-[#2D0B04]/70">
                                * Campos obrigatórios
                            </span>

                            <button
                                type="submit"
                                disabled={status === "sending"}
                                className="border border-[#2D0B04] bg-[#2D0B04] px-5 py-2.5 text-xs uppercase tracking-[0.12em] text-[#e3dd8c] transition hover:bg-transparent hover:text-[#2D0B04] disabled:cursor-wait disabled:opacity-60"
                            >
                                {status === "sending" ? "Enviando..." : "Enviar solicitação"}
                            </button>
                        </div>
                    </form>
                )}
            </motion.section>
        </motion.div>
    );
}

export default function ReservationProvider({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);
    const [initialSpace, setInitialSpace] = useState("");
    const [modalInstance, setModalInstance] = useState(0);
    const hasHistoryEntryRef = useRef(false);

    useEffect(() => {
        const handlePopState = () => {
            if (!hasHistoryEntryRef.current) return;

            hasHistoryEntryRef.current = false;
            setOpen(false);
        };

        window.addEventListener("popstate", handlePopState);

        return () => {
            window.removeEventListener("popstate", handlePopState);
        };
    }, []);

    const openReservation = useCallback((space = "") => {
        if (!hasHistoryEntryRef.current) {
            window.history.pushState(
                { reservationModal: true },
                "",
            );

            hasHistoryEntryRef.current = true;
        }

        setInitialSpace(space);
        setModalInstance((current) => current + 1);
        setOpen(true);
    }, []);

    const closeReservation = useCallback(() => {
        setOpen(false);

        if (hasHistoryEntryRef.current) {
            hasHistoryEntryRef.current = false;
            window.history.back();
        }
    }, []);

    const contextValue = useMemo(
        () => ({ openReservation }),
        [openReservation],
    );

    return (
        <ReservationContext.Provider value={contextValue}>
            {children}

            <AnimatePresence>
                {open && (
                    <ReservationModal
                        key={modalInstance}
                        initialSpace={initialSpace}
                        onClose={closeReservation}
                    />
                )}
            </AnimatePresence>
        </ReservationContext.Provider>
    );
}
