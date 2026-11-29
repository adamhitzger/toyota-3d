"use client"

import { useEffect, useId, useRef, useState } from "react"

// Tlačítko „Video“ a okno s přehrávačem videa vozu ze Sanity. Nativní <dialog> se
// otevírá v top layer, takže ho neořízne ani nezablokuje pointer-events-none rodič.
export default function VideoVozu({ video, nazev }: { video: { url: string | null; mimeType: string | null }; nazev: string }) {
    const [otevreno, setOtevreno] = useState(false)
    const dialog = useRef<HTMLDialogElement>(null)
    const id = useId()

    useEffect(() => {
        const d = dialog.current
        if (!d) return
        if (otevreno && !d.open) d.showModal()
        if (!otevreno && d.open) d.close()
    }, [otevreno])

    if (!video.url) return null

    return (
        <>
            <button
                onClick={() => setOtevreno(true)}
                className="flex h-11 shrink-0 items-center gap-2.5 border-t border-ink px-3.5 font-mono text-[12px] uppercase tracking-[0.06em] text-ink hover:bg-paper-2 md:text-[13px]"
            >
                <span aria-hidden className="flex size-5 items-center justify-center bg-red text-[9px] text-on-ink">
                    ▶
                </span>
                Video
            </button>
            <dialog
                ref={dialog}
                aria-labelledby={id}
                data-lenis-prevent
                onClose={() => setOtevreno(false)}
                onClick={(e) => e.target === e.currentTarget && setOtevreno(false)}
                className="pointer-events-auto m-auto w-[min(1100px,calc(100vw-32px))] max-w-none border border-ink bg-ink p-0 text-on-ink backdrop:bg-ink/80"
            >
                <div className="flex h-11 items-center justify-between gap-4 border-b border-on-ink/20 pl-3.5">
                    <p id={id} className="truncate font-mono text-[12px] uppercase tracking-[0.06em] md:text-[13px]">
                        {nazev} · video
                    </p>
                    <button onClick={() => setOtevreno(false)} aria-label="Zavřít video" className="flex size-11 shrink-0 items-center justify-center font-mono text-xl hover:bg-on-ink/10">
                        ×
                    </button>
                </div>
                {otevreno && (
                    <video controls autoPlay playsInline className="block max-h-[calc(100dvh-140px)] w-full bg-ink">
                        <source src={video.url} type={video.mimeType ?? undefined} />
                    </video>
                )}
            </dialog>
        </>
    )
}
