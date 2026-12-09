"use client";

import Image from "next/image";
import { Ballet } from "@/app/font/ballet";
import { Title } from "@/app/component/TItle/Title";
import { Text } from "@/app/component/Text/Text";
import { Button } from "../Button/Button";
import { useReservation } from "@/app/component/reservation/ReservationProvider";

const ballet = Ballet;

export default function Music() {
    const { openReservation } = useReservation();
    return (
        <div className="pb-20 md:pb-0">
            <section id="musica" className="relative left-1/2 -mt-5 flex w-screen -translate-x-1/2 items-center overflow-hidden bg-[#270600] py-15 md:min-h-[47rem] md:py-0">
                <Image
                    src="/imgs/musica.png"
                    alt="Mãos tocando um teclado de piano"
                    fill
                    quality={90}
                    sizes="100vw"
                    className="object-cover object-right md:object-center"
                />
                <div className="absolute inset-0 bg-black/40 md:bg-black/5" />

                <div className="relative z-10 md:ml-60 px-5 md:px-16">
                    <div className="relative max-w-4xl">
                        <span
                            aria-hidden
                            className={`${ballet.className} pointer-events-none absolute -left-4 -top-20 z-0 hidden select-none text-[140px] leading-none text-[#a3a566] md:-left-57 md:-top-15 md:block md:text-[200px]`}
                        >
                            M
                        </span>

                        <div className="relative z-10 flex flex-col items-start">
                            <Title as="h1" className="tracking-wider text-white">
                                Música ao vivo toda semana
                            </Title>

                            <Text
                                size="sm"
                                className="mt-2 max-w-md text-white/90 md:mt-4"
                            >
                                Desfrute de apresentações com artistas selecionados enquanto aprecia
                                a vista panorâmica. Oferecemos almoços ao som de teclado e jantares
                                à luz de velas com música ao vivo.
                            </Text>
                        </div>
                    </div>
                </div>
            </section>

            <section id="contato" className="flex w-full flex-col items-end bg-[#979258] px-0 py-10 text-right md:items-center md:py-36 md:text-center">
                <Title as="h1" className="max-w-5xl tracking-wider text-[#2D0B04]">
                    Vem turistar na melhor vista da cidade!
                </Title>

                <Text
                    size="sm"
                    className="mt-4 w-full max-w-2xl text-[#8a4a1e] md:w-auto"
                >
                    Ficou com alguma dúvida ou quer reservar uma mesa ou espaço?
                    <br /> Preencha nosso formulário e nossa equipe retornará para você.
                </Text>

                <Button
                    type="button"
                    onClick={() => openReservation()}
                    variant="outline"
                    colors={{ text: "#7C5020", border: "#7C5020", hoverBg: "#534f20", hoverText: "#cec2b6", hoverBorder: "#504c22" }}
                    className="mt-8 font-serif [font-variant:small-caps] md:mt-6"
                >
                    Entrar em contato
                </Button>
            </section>
        </div>
    );
}