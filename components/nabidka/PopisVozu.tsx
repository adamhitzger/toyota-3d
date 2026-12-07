"use client"

import { PortableText, type PortableTextComponents } from "@portabletext/react"
import { useId } from "react"

import type { VUZ_QUERY_RESULT } from "@/sanity.types"

import { cena } from "./texty"
import VideoVozu from "./VideoVozu"

type Detail = NonNullable<VUZ_QUERY_RESULT>

const desetinne = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1 })

const bloky: PortableTextComponents = {
    block: {
        normal: ({ children }) => <p className="font-body text-[15px] leading-[1.45] text-ink">{children}</p>,
        h3: ({ children }) => <h3 className="font-display text-[17px] font-black uppercase leading-none tracking-[-0.02em] text-ink">{children}</h3>,
    },
    list: { bullet: ({ children }) => <ul className="flex flex-col gap-1 pl-4 font-body text-[15px] leading-[1.4] text-ink [list-style:square]">{children}</ul> },
}

// Má vůz co ukázat v panelu O voze? (jinak se tlačítko v liště nezobrazí)
export const maPopis = (vuz: Detail | null | undefined) => !!vuz && (!!vuz.popis?.length || !!vuz.motorizace?.length || !!vuz.video?.url)

// Panel „O voze“: popis, motorizace a video ze Sanity. Otevírá ho tlačítko vedle Poptat v liště
// pod autem a vysune se přímo nad ní (dřív visel vlevo v prostoru showroomu).
export default function PopisVozu({ vuz, onZavrit, className = "" }: { vuz: Detail; onZavrit: () => void; className?: string }) {
    const id = useId()
    const popis = vuz.popis ?? []
    const motorizace = vuz.motorizace ?? []
    if (!maPopis(vuz)) return null

    return (
        <section aria-labelledby={id} className={`pointer-events-auto flex min-h-0 flex-col border border-ink bg-panel ${className}`}>
            <div className="flex h-11 shrink-0 items-center justify-between gap-4 pl-3.5">
                <h2 id={id} className="truncate font-mono text-[12px] uppercase tracking-[0.06em] text-ink md:text-[13px]">
                    O voze · {vuz.nazev}
                </h2>
                <button onClick={onZavrit} aria-label="Zavřít informace o voze" className="flex size-11 shrink-0 items-center justify-center font-mono text-lg text-ink hover:bg-paper-2">
                    ×
                </button>
            </div>
            {vuz.video && <VideoVozu video={vuz.video} nazev={vuz.nazev ?? ""} />}
            {(popis.length > 0 || motorizace.length > 0) && (
                <div data-lenis-prevent className="flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain border-t border-ink px-3.5 pb-4 pt-3.5">
                    {popis.length > 0 && (
                        <div className="flex flex-col gap-2.5">
                            <PortableText value={popis} components={bloky} />
                        </div>
                    )}
                    {motorizace.length > 0 && (
                        <table className="w-full border-collapse text-left">
                            <caption className="pb-1.5 text-left font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2">Motorizace</caption>
                            <thead>
                                <tr className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-2">
                                    <th className="py-1 pr-2 font-normal">Pohon</th>
                                    <th className="py-1 pr-2 font-normal">Cena</th>
                                    <th className="py-1 pr-2 font-normal">l/100 km</th>
                                    <th className="py-1 font-normal">CO₂ g/km</th>
                                </tr>
                            </thead>
                            <tbody>
                                {motorizace.map((m) => (
                                    <tr key={m._key} className="border-t border-hair font-body text-[14px] text-ink">
                                        <td className="py-1.5 pr-2 font-bold">{m.pohon}</td>
                                        <td className="whitespace-nowrap py-1.5 pr-2">{m.cena ? cena(m.cena) : "–"}</td>
                                        <td className="py-1.5 pr-2">{m.spotreba ? desetinne.format(m.spotreba) : "–"}</td>
                                        <td className="py-1.5">{m.emise ?? "–"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </section>
    )
}
