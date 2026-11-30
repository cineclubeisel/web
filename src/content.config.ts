import { defineCollection } from 'astro/content/config'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { AGE_RATINGS, GENRES, keys } from './util'

const displayNames = new Intl.DisplayNames(['pt-PT'], { type: 'language' })
const displayableLanguageCodeSchema = z
    .string()
    .min(2)
    .max(16)
    .refine(
        code => {
            try {
                const [canonical] = Intl.getCanonicalLocales(code)
                const resolved = displayNames.of(canonical)
                return resolved && resolved.toLowerCase() !== canonical.toLowerCase()
            } catch {
                return false
            }
        },
        {
            message: 'Must be a valid language code',
        },
    )

const events = defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/events' }),
    schema: ({ image }) =>
        z.object({
            movie: z.object({
                title: z.string(),
                year: z.number().int().positive(),
                ageRating: z.enum(keys(AGE_RATINGS)),
                director: z.string(),
                genre: z.array(z.enum(GENRES)),

                poster: image(),
                backdrop: image(),

                language: z.object({
                    audio: displayableLanguageCodeSchema,
                    subtitles: displayableLanguageCodeSchema.optional(),
                }),

                trailer: z.url().optional(),

                links: z.object({
                    letterboxd: z.url(),
                    tmdb: z.url(),
                    imdb: z.url(),
                }),
            }),

            date: z.coerce.date(),
            duration: z.number().int().positive(),
            location: z.enum(['Auditório A', 'Auditório F']),
        }),
})

export const collections = { events }
