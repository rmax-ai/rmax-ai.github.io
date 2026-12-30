import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { date, metadata } from './lib/schema';

const text = z.string().trim().min(1);

export const collections = {
  notes: defineCollection({
    loader: glob({
      base: './notes',
      pattern: ['*.md', '*.mdx', '*/index.md', '*/index.mdx', '!index.md'],
      // Keep filenames unique until we can report both sides of a route collision.
      generateId: ({ entry }) => entry,
      deferRender: true,
    }),
    schema: metadata.extend({
      title: text,
      description: text,
      date,
      updated: date.optional(),
      author: text.default('Max'),
      topic: z.enum(['verify', 'agents', 'knowledge']).optional(),
      status: z.enum(['published', 'draft']).default('published'),
      tags: z.array(text).default([]),
      reading_time: z.string().regex(/^\d+([–-]\d+)? min( read)?$/).optional(),
      slug: text.optional(),
      site: z.literal('rmax.ai').optional(),
      section: z.literal('notes').optional(),
      type: text.optional(),
      canonical_url: z.url().optional(),
      license: text.optional(),
    }),
  }),
};
