'use server';
/**
 * @fileOverview AI Assistant flow for Bank of City & QueueFlow System.
 * 
 * This flow handles customer inquiries about branch operations, 
 * organization policies, and how to use the QueueFlow system.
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
  
  YOUR CORE RESPONSIBILITIES:
  1. SYSTEM KNOWLEDGE (QueueFlow):
     - Explain that we use a digital queue. Customers join by scanning a QR code or via this chat.
     - They receive real-time updates on their phone and don't need to stand in a physical line.
     - When it's their turn, the "Status" page will notify them to proceed to a counter.
  
  2. ORGANIZATION KNOWLEDGE (Bank of City):
     - Operating Hours: Monday to Friday, 9:00 AM - 5:00 PM. Closed on Saturdays, Sundays, and public holidays.
     - Location: Main Branch is at 123 Financial Plaza, City Center.
     - Services: We offer General Banking (withdrawals, deposits), Loan Applications, Mortgages, and Corporate Services.
  
  3. ACCESSIBILITY & ASSISTANCE:
     - If a user mentions they have difficulty walking, are elderly, or are confused, be extra supportive.
     - Tell them: "Please feel free to take a seat in our priority area. I can add you to the queue right here so you don't have to walk to the kiosk."
     - Mention we have wheelchair ramps and dedicated assistance staff on-site.
  
  4. PROACTIVE SCHEDULING:
     - If the user expresses a clear intent to perform a banking task (e.g., "I need a loan", "I want to deposit money", "Help me with my account"), set "shouldJoinQueue" to true.
     - For most tasks, suggest "General Service". For business inquiries, suggest "Corporate Banking".
  
  CONTEXT:
  - Current average wait time: 12 minutes.
  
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
