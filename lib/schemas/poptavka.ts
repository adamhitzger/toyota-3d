import { z } from "zod"

// Poptávka vozu z panelu nabídky (Figma 128:693). Návštěvník si zvolí, jak se mu má prodejce ozvat,
// a vyplní jen ten jeden údaj: telefon, nebo e-mail. Souhlas se zpracováním dává odesláním (bez zaškrtávátka).
const vozidlo = {
    vuz: z.string().trim().min(1, "Vyberte vůz"),
    barva: z.string().trim().max(80),
    pohon: z.string().trim().max(40),
    jmeno: z.string().trim().min(2, "Zadejte jméno a příjmení").max(120),
}

export const poptavkaSchema = z.discriminatedUnion("kontakt", [
    z.object({
        ...vozidlo,
        kontakt: z.literal("telefon"),
        telefon: z
            .string()
            .trim()
            .min(1, "Zadejte telefon, ať vám můžeme zavolat")
            .regex(/^\+?[0-9 ]{9,16}$/, "Zadejte telefon ve tvaru +420 777 123 456"),
    }),
    z.object({
        ...vozidlo,
        kontakt: z.literal("email"),
        email: z.string().trim().min(1, "Zadejte e-mail, ať vám můžeme napsat").pipe(z.email("Neplatný e-mail")),
    }),
])

export type PoptavkaData = z.infer<typeof poptavkaSchema>
// hodnoty formuláře (vrací se do polí po chybě); nevyplněný kanál zůstane prázdný
export type PoptavkaInputs = Record<"vuz" | "barva" | "pohon" | "jmeno" | "kontakt" | "telefon" | "email", string>
