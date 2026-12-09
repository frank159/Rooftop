import Link from "next/link";

const links = [
    { label: "Home", href: "#home" },
    { label: "Sobre nós", href: "#sobre" },
    { label: "Cozinha & coquetelaria", href: "#cozinha" },
    { label: "Música", href: "#musica" },
    { label: "Contato", href: "#contato" },
];

export default function Footer() {
    return (
        <footer className="bg-[#270600] px-5 py-8 text-[#e3ddc0] sm:px-8 md:py-10">
            <div className="mx-auto flex max-w-[1720px] flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                    <Link
                        href="#home"
                        className="font-[family-name:var(--font-allison)] text-5xl leading-none text-white transition-colors hover:text-[#e3dd8c]"
                    >
                        Zênite Rooftop
                    </Link>
                    <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#e3ddc0]/75">
                        Gastronomia, coquetelaria e experiências em uma vista única.
                    </p>
                </div>

                <nav aria-label="Navegação do rodapé" className="flex flex-wrap gap-x-5 gap-y-3 text-xs uppercase tracking-wider">
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="transition-colors hover:text-[#e3dd8c]"
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>
            </div>

            <div className="mx-auto mt-7 flex max-w-[1720px] flex-col gap-2 border-t border-[#989258]/35 pt-4 text-[11px] text-[#e3ddc0]/65 sm:flex-row sm:items-center sm:justify-between">
                <span>© Zênite Rooftop. Todos os direitos reservados.</span>
                <a
                    href="https://wa.me/5541996262562"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit transition-colors hover:text-[#e3dd8c]"
                >
                    Fale com nossa equipe pelo WhatsApp
                </a>
            </div>
        </footer>
    );
}
