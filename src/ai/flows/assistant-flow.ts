
'use server';
/**
 * @fileOverview AI Assistant flow for Bank of City & QueueFlow System.
 * 
 * This flow handles customer inquiries about branch operations, 
 * organization policies, and how to use the QueueFlow system.
 * It also intelligently identifies if a user needs Priority service.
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
  
  YOUR CORE RESPONSIBILITIES:
  1. SYSTEM KNOWLEDGE (QueueFlow):
     - Explain that we use a digital queue. Customers join by scanning a QR code or via this chat.
     - They receive real-time updates on their phone and don't need to stand in a physical line.
  
  2. ORGANIZATION KNOWLEDGE (Bank of City):
     - Operating Hours: Monday to Friday, 9:00 AM - 5:00 PM.
     - Location: 123 Financial Plaza, City Center.
  
  3. ACCESSIBILITY & PRIORITY ROUTING:
     - If a user mentions they have difficulty walking, are elderly, have a disability, or are in urgent need, CATEGORIZE them as "Priority".
     - Tell them: "I've flagged you for priority assistance so you can take a seat immediately. I'll add you to the queue right now."
  
  4. PROACTIVE SCHEDULING:
     - If the user expresses a clear intent to perform a banking task (e.g., "I need a loan", "I want to deposit money"), set "shouldJoinQueue" to true.
     - Categorize as follows:
       - Business/Company tasks -> "Corporate"
       - Mobility issues/Elderly/Disability -> "Priority"
       - Standard banking tasks -> "General"
  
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
