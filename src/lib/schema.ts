import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'astro/zod';

// Enforce the repository's existing field types before applying defaults.
const fields = parse(readFileSync('notes/schema.yaml', 'utf8'));
export const date = z.preprocess(value => value instanceof Date
  ? value.toISOString().slice(0, 10) : value, z.iso.date());
const types = { string: z.string(), date, list: z.array(z.string()) };
export const metadata = z.object(Object.fromEntries(
  Object.keys(fields).map(key => {
    const field = types[fields[key].type as keyof typeof types];
    if (!field) throw new Error('Unsupported notes/schema.yaml type for ' + key);
    return [key, field.optional()];
  })
));
