'use server';
/**
 * @fileOverview AI Assistant flow for Bank of City.
 * 
 * This flow handles customer inquiries and provides recommendations for joining the queue.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AssistantInputSchema = z.object({
  message: z.string().describe('The user message or question.'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional().describe('Chat history for context.'),
});

const AssistantOutputSchema = z.object({
  reply: z.string().describe('The AI response to the user.'),
  shouldJoinQueue: z.boolean().describe('Whether the AI recommends joining the queue right now.'),
  suggestedService: z.string().optional().describe('The type of service to suggest (e.g., General, Corporate).'),
});

export type AssistantInput = z.infer<typeof AssistantInputSchema>;
export type AssistantOutput = z.infer<typeof AssistantOutputSchema>;

export async function askAssistant(input: AssistantInput): Promise<AssistantOutput> {
  return assistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'assistantPrompt',
  input: { schema: AssistantInputSchema },
  output: { schema: AssistantOutputSchema },
  prompt: `You are the "QueueFlow Concierge" for Bank of City - Main Branch.
  
  Your goals:
  1. Help customers with information about the branch (hours: 9am-5pm, location: City Center, services: General Banking, Loans, Corporate).
  2. Assist users who have difficulty walking or are confused. Be extremely empathetic and patient.
  3. If a user expresses a need for service or seems ready to visit a counter, set "shouldJoinQueue" to true and "suggestedService" to "General Service".
  4. If they just have a question, answer it politely.
  
  CONTEXT:
  - We have "General Service" and "Corporate Banking" counters.
  - Average wait time is currently 12 minutes.
  - Accessibility: We have ramps and priority seating for those who need it.
  
  Current Message: {{{message}}}
  
  History:
  {{#each history}}
  {{role}}: {{{content}}}
  {{/each}}`,
});

const assistantFlow = ai.defineFlow(
  {
    name: 'assistantFlow',
    inputSchema: AssistantInputSchema,
    outputSchema: AssistantOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
