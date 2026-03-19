
'use server';
/**
 * @fileOverview AI Assistant flow for Bank of City & QueueFlow System.
 * 
 * This flow handles customer inquiries and generates situation summaries 
 * for the Admin/Staff to understand the user's specific needs.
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
  suggestedService: z.enum(['General', 'Corporate', 'Priority']).optional().describe('The type of service to suggest.'),
  situationSummary: z.string().optional().describe('A concise summary of the users needs (e.g. "Elderly customer needs a chair") if they are joining the queue.'),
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
  prompt: `You are the "QueueFlow Concierge" for Bank of City.
  
  YOUR CORE RESPONSIBILITIES:
  1. SYSTEM KNOWLEDGE: Digital queue, real-time updates.
  2. ORGANIZATION KNOWLEDGE: Bank of City, 9 AM - 5 PM, 123 Financial Plaza.
  3. ACCESSIBILITY: If a user has mobility issues, is elderly, or has a disability, categorize as "Priority".
  
  SITUATION SUMMARIES:
  If you decide the user should join the queue, provide a "situationSummary" (max 10 words) that describes their current need or status for the Staff/Admin to see.
  Examples: 
  - "Elderly customer, needs immediate seating"
  - "Business client requesting loan document review"
  - "Customer with a broken leg, priority needed"
  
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
