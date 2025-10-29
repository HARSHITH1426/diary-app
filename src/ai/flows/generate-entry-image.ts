'use server';

/**
 * @fileOverview This flow generates an image for a diary entry based on its title.
 *
 * - generateEntryImage - A function that generates an image.
 * - GenerateEntryImageInput - The input type for the generateEntryImage function.
 * - GenerateEntryImageOutput - The return type for the generateEntryImage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateEntryImageInputSchema = z.object({
  title: z.string().describe('The title of the diary entry.'),
});
export type GenerateEntryImageInput = z.infer<
  typeof GenerateEntryImageInputSchema
>;

const GenerateEntryImageOutputSchema = z.object({
  imageUrl: z
    .string()
    .describe('The data URI of the generated image.'),
});
export type GenerateEntryImageOutput = z.infer<
  typeof GenerateEntryImageOutputSchema
>;

export async function generateEntryImage(
  input: GenerateEntryImageInput
): Promise<GenerateEntryImageOutput> {
  return generateEntryImageFlow(input);
}

const generateEntryImageFlow = ai.defineFlow(
  {
    name: 'generateEntryImageFlow',
    inputSchema: GenerateEntryImageInputSchema,
    outputSchema: GenerateEntryImageOutputSchema,
  },
  async ({ title }) => {
    const { media } = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `Generate a beautiful, artistic, and emotionally resonant image that visually represents the diary entry title: "${title}". The style should be slightly abstract and evocative, like a memory or a dream.`,
    });
    
    if (!media.url) {
      throw new Error('Image generation failed to return a URL.');
    }

    return {
      imageUrl: media.url,
    };
  }
);
