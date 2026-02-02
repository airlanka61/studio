'use server';

/**
 * @fileOverview A flow for suggesting file names based on media content.
 *
 * - suggestFileName - A function that suggests a file name based on media content.
 * - SuggestFileNameInput - The input type for the suggestFileName function.
 * - SuggestFileNameOutput - The return type for the suggestFileName function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestFileNameInputSchema = z.object({
  mediaDataUri: z
    .string()
    .describe(
      'The media file as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' /* e.g., a photo, video, or audio file */
    ),
  namingConvention: z.string().describe('The naming convention to follow.'),
});
export type SuggestFileNameInput = z.infer<typeof SuggestFileNameInputSchema>;

const SuggestFileNameOutputSchema = z.object({
  suggestedName: z.string().describe('The suggested file name.'),
});
export type SuggestFileNameOutput = z.infer<typeof SuggestFileNameOutputSchema>;

export async function suggestFileName(
  input: SuggestFileNameInput
): Promise<SuggestFileNameOutput> {
  return suggestFileNameFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestFileNamePrompt',
  input: {schema: SuggestFileNameInputSchema},
  output: {schema: SuggestFileNameOutputSchema},
  prompt: `You are an expert in digital asset management. You will analyze the content of a media file and suggest a relevant and descriptive name based on the following naming convention: {{{namingConvention}}}.

Here is the media file: {{media url=mediaDataUri}}.

Based on the content of the media file and the naming convention, suggest a file name.

Ensure the suggested name is concise and accurately reflects the content of the file.`,
});

const suggestFileNameFlow = ai.defineFlow(
  {
    name: 'suggestFileNameFlow',
    inputSchema: SuggestFileNameInputSchema,
    outputSchema: SuggestFileNameOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
