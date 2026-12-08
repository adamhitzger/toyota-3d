import type { VUZ_QUERY_RESULT } from "@/sanity.types"

import type { Varianta } from "@/components/CarViewer"

import { pohon as nazevPohonu, type TypMotoru } from "./texty"
import { Stitek } from "./ui"

type Verze = NonNullable<VUZ_QUERY_RESULT>["verzeModelu"][number]

const mono = "font-mono uppercase tracking-[0.06em]"

// Přepínač pohonu vozu: na desktopu mezi názvem a cenou v liště, jinak první řádek lišty
export function VyberPohonu({ pohony, pohon, onPohon }: { pohony: TypMotoru[]; pohon: TypMotoru; onPohon: (t: TypMotoru) => void }) {
    return (
        <>
            <span className={`text-[10px] text-ink-2 xl:text-[11px] ${mono}`}>Pohon</span>
            <span role="radiogroup" aria-label="Pohon" className="flex min-w-0 flex-auto border border-ink">
                {pohony.map((t, i) => {
                    const aktivni = t === pohon
                    return (
                        <button
                            key={t}
                            role="radio"
                            aria-checked={aktivni}
                            onClick={() => onPohon(t)}
                            className={`relative flex h-9 flex-auto items-center justify-center whitespace-nowrap px-2.5 text-xs xl:px-3.5 ${mono} ${i > 0 ? "border-l border-ink" : ""} ${aktivni ? "bg-ink text-on-ink" : "bg-panel text-ink hover:bg-paper-2"}`}
                        >
                            {nazevPohonu(t)}
                            {aktivni && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-red" />}
                        </button>
                    )
                })}
            </span>
        </>
    )
}

// Při výzvě (.zare-poptat) se písmena po vlně přetočí na stejná a šipka odjede vpravo a vrátí se zleva
// mobil: šipka se na telefonech (i na šířku = dotykové ovládání) schová, ať se řádek lišty vejde.
// hidden! s vykřičníkem: .poptat-sipka v globals.css (mimo @layer) jinak přebije display
function NapisPoptat({ mobil = false }: { mobil?: boolean }) {
    return (
        <>
            <span className="poptat-napis">
                <span className="sr-only">Poptat</span>
                {[..."Poptat"].map((p, i) => (
                    <span key={i} aria-hidden data-p={p} style={{ animationDelay: `${i * 55}ms` }}>
                        {p}
                    </span>
                ))}
            </span>
            <span aria-hidden className={`poptat-sipka ${mobil ? "max-md:hidden! pointer-coarse:hidden!" : ""} transition-transform duration-300 ease-expo group-hover:translate-x-0.5`}>
                <span data-p="→">→</span>
            </span>
        </>
    )
}

// Lišta pod autem na koberci (Figma 122:719): zpět na modely, verze, barva, otočení, název a cena vozu,
// poptávka, zpět na nabídku. Velký desktop = jeden řádek (MacBook dva), tablet = dva až tři,
// mobil = tři řádky pod sebou (název je nad autem) a otáčí se jen tažením.
export default function OvladaniVozu({
    oVoze,
    stitek,
    nazev,
    cena,
    varianty,
    barva,
    onBarva,
    pohony,
    pohon,
    onPohon,
    verze,
    slug,
    onVerze,
    onOtocit,
    onPoptat,
    zare,
    onModely,
    onNabidka,
}: {
    // tlačítko O voze vedle Poptat (null = vůz nemá popis, motorizaci ani video)
    oVoze: { otevreno: boolean; onClick: () => void } | null
    stitek: string
    nazev: string
    cena: string
    varianty: Varianta[]
    barva: Varianta | undefined
    onBarva: (key: string) => void
    pohony: TypMotoru[]
    pohon: TypMotoru
    onPohon: (t: TypMotoru) => void
    verze: Verze[]
    slug: string
    onVerze: (slug: string) => void
    onOtocit: (deg: number) => void
    onPoptat: () => void
    zare: boolean
    onModely: () => void
    onNabidka: () => void
}) {
    // Model s elektrickými i spalovacími verzemi (Proace City Verso: Business, Family, VIP v obou)
    // má výbavy rozdělené podle pohonu, jinak by se stejné názvy opakovaly vedle sebe.
    const skupiny = verze.reduce<{ typ: TypMotoru; verze: Verze[] }[]>((acc, v) => {
        const s = acc.find((x) => x.typ === v.typMotoru)
        if (s) s.verze.push(v)
        else acc.push({ typ: v.typMotoru, verze: [v] })
        return acc
    }, [])
    const vyberVerze = (vyska: string, roztahnout: boolean) =>
        skupiny.length < 2 ? (
            tlacitkaVerzi(verze, vyska, roztahnout, "Verze")
        ) : roztahnout ? (
            <div className="flex h-full w-full flex-col">
                {skupiny.map((s, i) => (
                    <div key={s.typ} className={`flex flex-1 md:min-h-10 ${i > 0 ? "border-t border-ink" : ""}`}>
                        <span className={`flex w-[76px] shrink-0 items-center border-r border-ink px-3 text-[10px] text-ink-2 ${mono}`}>{nazevPohonu(s.typ)}</span>
                        {tlacitkaVerzi(s.verze, vyska, true, `Verze ${nazevPohonu(s.typ)}`)}
                    </div>
                ))}
            </div>
        ) : (
            <div className="flex items-center gap-4">
                {skupiny.map((s) => (
                    <div key={s.typ} className="flex items-center gap-2">
                        <span className={`text-[11px] text-ink-2 ${mono}`}>{nazevPohonu(s.typ)}</span>
                        {tlacitkaVerzi(s.verze, vyska, false, `Verze ${nazevPohonu(s.typ)}`)}
                    </div>
                ))}
            </div>
        )
    const tlacitkaVerzi = (seznam: Verze[], vyska: string, roztahnout: boolean, popisek: string) => (
        <div role="radiogroup" aria-label={popisek} className={`flex ${roztahnout ? "h-full w-full" : "border border-ink"}`}>
            {seznam.map((v, i) => {
                const aktivni = v.slug === slug
                return (
                    <button
                        key={v._id}
                        role="radio"
                        aria-checked={aktivni}
                        onClick={() => onVerze(v.slug)}
                        className={`relative flex ${vyska} items-center justify-center text-xs ${mono} ${roztahnout ? "flex-auto px-1 max-[400px]:text-[11px] max-[400px]:tracking-normal" : "px-3.5"} ${i > 0 ? "border-l border-ink" : ""} ${aktivni ? "bg-ink text-on-ink" : "bg-panel text-ink hover:bg-paper-2"}`}
                    >
                        {v.verze ?? v.nazev}
                        {aktivni && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-red" />}
                    </button>
                )
            })}
        </div>
    )

    // kratky = mobil: „Info“ bez křížku, jinak by se spodní řádek lišty nevešel na 360 px
    const tlacitkoOVoze = (trida: string, kratky = false) =>
        oVoze && (
            <button
                onClick={oVoze.onClick}
                aria-expanded={oVoze.otevreno}
                aria-label={kratky ? "O voze" : undefined}
                className={`flex shrink-0 items-center gap-2 border-l border-ink ${oVoze.otevreno ? "bg-ink text-on-ink" : "bg-panel text-ink hover:bg-paper-2"} ${mono} ${trida}`}
            >
                {kratky ? (
                    <>
                        <span className="md:hidden">Info</span>
                        <span className="hidden md:inline">O voze</span>
                    </>
                ) : (
                    "O voze"
                )}
                <span aria-hidden className={`text-base leading-none transition-transform duration-300 ease-expo ${kratky ? "hidden md:inline" : ""} ${oVoze.otevreno ? "rotate-45" : ""}`}>
                    +
                </span>
            </button>
        )

    const vyberBarvy = (vzorek: string) => (
        <>
            <div className="flex shrink-0 flex-col gap-0.5">
                <span className={`text-[10px] text-ink-2 xl:text-[11px] ${mono}`}>Barva</span>
                <span className="font-body text-[13px] font-bold text-ink xl:text-sm">{barva?.nazevBarvy}</span>
            </div>
            <div role="radiogroup" aria-label="Barva" className="flex flex-wrap items-center gap-2">
                {varianty.map((v) => {
                    const aktivni = v._key === barva?._key
                    return (
                        <button
                            key={v._key}
                            role="radio"
                            aria-checked={aktivni}
                            aria-label={v.nazevBarvy}
                            title={v.nazevBarvy}
                            onClick={() => onBarva(v._key)}
                            className="flex flex-col items-center gap-1"
                        >
                            <span className={`${vzorek} ${aktivni ? "border-2 border-ink" : "border border-hair"}`} style={{ backgroundColor: v.hex ?? undefined }} />
                            <span className={`h-[3px] w-full ${aktivni ? "bg-red" : "bg-transparent"}`} />
                        </button>
                    )
                })}
            </div>
        </>
    )

    return (
        <div className="pointer-events-auto border border-ink bg-panel text-ink">
            {/* desktop: vlevo ovládání, vpravo vůz (název, pohon, cena) vedle Poptat. Když se obojí nevejde
                na jeden řádek (MacBook), druhá skupina se zalomí pod první; dělicí čáry dělá gap-px na černém podkladu. */}
            <div className="hidden flex-wrap gap-px bg-ink xl:flex">
                <div className="flex grow items-stretch whitespace-nowrap bg-panel [&>*]:shrink-0">
                    <button onClick={onModely} className={`flex min-h-16 items-center px-4 text-[13px] hover:bg-paper-2 ${mono}`}>
                        ← Modely
                    </button>
                    {verze.length > 1 && (
                        <div className="flex min-h-16 items-center gap-2 border-l border-ink px-4">
                            {skupiny.length < 2 && <span className={`text-[11px] text-ink-2 ${mono}`}>Verze</span>}
                            {vyberVerze("h-9", false)}
                        </div>
                    )}
                    <div className="flex min-h-16 items-center gap-3.5 border-l border-ink px-4">{vyberBarvy("size-6")}</div>
                    <span className="grow" />
                    <button aria-label="Otočit doleva" onClick={() => onOtocit(-30)} className="min-h-16 w-16 border-l border-ink font-mono text-sm hover:bg-paper-2 active:scale-[0.98]">
                        ←
                    </button>
                    <button aria-label="Otočit doprava" onClick={() => onOtocit(30)} className="min-h-16 w-16 border-l border-ink font-mono text-sm hover:bg-paper-2 active:scale-[0.98]">
                        →
                    </button>
                </div>
                <div className="flex min-w-0 grow items-stretch whitespace-nowrap bg-panel">
                    <div className="flex min-w-0 grow flex-col justify-center gap-1 px-5 py-2.5 [@media(max-height:500px)]:py-1.5">
                        <Stitek className="[@media(max-height:500px)]:hidden">[ {stitek} ]</Stitek>
                        <h2 className="truncate font-display text-[30px] font-black uppercase leading-[0.95] tracking-[-0.035em] text-ink">{nazev}</h2>
                    </div>
                    {pohony.length > 1 && (
                        <div className="flex shrink-0 items-center gap-2 border-l border-ink px-4">
                            <VyberPohonu pohony={pohony} pohon={pohon} onPohon={onPohon} />
                        </div>
                    )}
                    <p className="flex shrink-0 flex-col justify-center gap-1 border-l border-ink px-5">
                        <span className={`text-[11px] text-ink-2 ${mono} [@media(max-height:500px)]:hidden`}>Cena od</span>
                        <span className="font-display text-[26px] font-black leading-[0.95] tracking-[-0.02em] text-ink">{cena}</span>
                    </p>
                    {tlacitkoOVoze("min-h-16 px-4 text-[13px]")}
                    <button onClick={onPoptat} className={`${zare ? "zare-poptat" : ""} group flex min-h-16 shrink-0 items-center gap-3 bg-ink px-5 text-[13px] text-on-ink ${mono}`}>
                        <NapisPoptat />
                    </button>
                    <button onClick={onNabidka} className={`flex min-h-16 shrink-0 items-center bg-red px-4 text-[13px] text-on-ink ${mono}`}>
                        ← Nabídka vozů
                    </button>
                </div>
            </div>

            {/* mobil */}
            <div className="flex flex-col whitespace-nowrap xl:hidden">
                {pohony.length > 1 && (
                    <div className="flex items-center gap-3 border-b border-ink px-3.5 py-2">
                        <VyberPohonu pohony={pohony} pohon={pohon} onPohon={onPohon} />
                    </div>
                )}
                <div className="flex flex-col md:flex-row">
                    <div className="flex items-center gap-3 px-3.5 pb-2.5 pt-3 md:py-2">{vyberBarvy("size-5")}</div>
                    {verze.length > 1 && <div className="border-t border-ink md:flex-1 md:border-l md:border-t-0">{vyberVerze("h-10 md:h-full", true)}</div>}
                </div>
                <div className="flex border-t border-ink">
                    <button onClick={onModely} className={`flex h-12 items-center px-3.5 text-xs md:h-auto md:min-h-14 ${mono}`}>
                        ← Modely
                    </button>
                    {/* od md název a cena vedle Poptat (na mobilu jsou nahoře nad autem) */}
                    <div className="hidden min-w-0 flex-1 flex-col justify-center gap-0.5 border-l border-ink px-4 py-2 md:flex">
                        <Stitek>[ {stitek} ]</Stitek>
                        <p className="flex items-baseline gap-3">
                            <span className="truncate font-display text-[22px] font-black uppercase leading-[0.95] tracking-[-0.035em] text-ink">{nazev}</span>
                            <span className="shrink-0 font-body text-[15px] font-bold text-ink">od {cena}</span>
                        </p>
                    </div>
                    {tlacitkoOVoze("h-12 px-3 text-xs md:h-auto md:px-4", true)}
                    <button onClick={onPoptat} className={`${zare ? "zare-poptat" : ""} flex h-12 min-w-0 flex-1 items-center justify-between gap-2 bg-ink px-3.5 text-[13px] text-on-ink md:h-auto md:flex-none md:gap-3 md:px-5 ${mono}`}>
                        <NapisPoptat mobil />
                    </button>
                    <button onClick={onNabidka} className={`flex h-12 items-center bg-red px-3.5 text-xs text-on-ink md:h-auto ${mono}`}>
                        <span aria-hidden className="mr-1.5 max-md:hidden pointer-coarse:hidden">←</span>
                        Nabídka
                    </button>
                </div>
            </div>
        </div>
    )
}
