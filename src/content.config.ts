import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    job: z.string(), // the "job to be done", in the user's own words
    summary: z.string(),
    stage: z.enum(['plan', 'before', 'during', 'after']),
    icon: z.string(),
    minutes: z.number(),
    order: z.number(),
    quickAnswer: z.array(z.string()),
    keywords: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]),
    sources: z.array(z.object({ title: z.string(), url: z.string() })).default([]),
    updated: z.coerce.date(),
  }),
});

export const collections = { guides };
