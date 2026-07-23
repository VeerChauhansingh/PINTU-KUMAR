import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper to initialize Gemini SDK lazily
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

/**
 * POST /api/parse-reminder
 * Takes natural language speech/text input and extracts date, time, task, person, place, category, recurrence.
 * Example input: "Remind me tomorrow at 10 AM to call Ravi about GST tax payment."
 */
app.post('/api/parse-reminder', async (req, res) => {
  try {
    const { prompt, referenceDate } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt string is required' });
    }

    const ai = getGenAI();
    const currentDateStr = referenceDate || new Date().toISOString().split('T')[0];
    const currentDayOfWeek = new Date(currentDateStr).toLocaleDateString('en-US', { weekday: 'long' });

    const systemInstruction = `You are a smart AI Reminder Assistant. 
Extract structured reminder details from natural language user voice or text input.
Today's reference date is ${currentDateStr} (${currentDayOfWeek}).

You MUST output structured JSON following this exact schema:
- task: clear concise title of the reminder (e.g., "Call Ravi")
- category: one of ["Date", "Time", "Birthday", "Anniversary", "Meeting", "Medicine", "EMI", "Insurance Renewal", "Property Registry", "Mutation", "Rent Collection", "GST Return", "ITR Filing", "Customer Follow-up", "Business Task"]
- date: YYYY-MM-DD format (infer relative words like "tomorrow", "next Monday", "15 August", "5th"). If no date is specified, use today's date ${currentDateStr}.
- time: HH:MM in 24-hour format (e.g. "10:00", "14:30", "09:00"). Default to "09:00" if no time is provided.
- recurrence: one of ["none", "daily", "weekly", "monthly", "yearly"]
- recurrenceDetail: string describing repeat rule (e.g., "every Monday", "every month on 5th") or empty string
- person: name of person involved (e.g. "Ravi") or empty string
- place: location/venue/link (e.g. "Office", "Zoom", "HDFC Bank") or empty string
- notes: extra metadata or key information extracted from the prompt
- amount: numeric string if money/EMI/rent/tax amount is mentioned (e.g., "15000") or empty string`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            task: { type: Type.STRING },
            category: { type: Type.STRING },
            date: { type: Type.STRING },
            time: { type: Type.STRING },
            recurrence: { type: Type.STRING },
            recurrenceDetail: { type: Type.STRING },
            person: { type: Type.STRING },
            place: { type: Type.STRING },
            notes: { type: Type.STRING },
            amount: { type: Type.STRING },
          },
          required: ['task', 'date', 'time', 'category', 'recurrence'],
        },
      },
    });

    const parsedText = response.text?.trim() || '{}';
    const result = JSON.parse(parsedText);
    res.json({ success: true, reminder: result });
  } catch (error: any) {
    console.error('Error in /api/parse-reminder:', error);
    res.status(500).json({ error: error.message || 'Failed to parse natural language reminder' });
  }
});

/**
 * POST /api/ai-assistant
 * Answers user questions about their stored reminders instantly.
 * Examples: "What are my reminders today?", "Any meeting tomorrow?", "What is pending this week?"
 */
app.post('/api/ai-assistant', async (req, res) => {
  try {
    const { question, reminders, referenceDate } = req.body;
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'Question is required' });
    }

    const ai = getGenAI();
    const todayStr = referenceDate || new Date().toISOString().split('T')[0];

    const systemInstruction = `You are the built-in Smart AI Reminder Assistant for a full-featured reminder application.
Answer the user's question directly, accurately, and concisely based strictly on their list of active stored reminders provided below.
Today's date is ${todayStr}.

Guidelines:
1. Be direct, crisp, and helpful. Use clear bullet points if listing multiple items.
2. Group reminders logically by date or status if answering summary questions (e.g., today's tasks, tomorrow's meetings, pending this week).
3. Specify date, time, category, person/place details, and overdue warnings if applicable.
4. If no matching reminders are found, state it pleasantly and suggest adding one.`;

    const promptContext = `User Question: "${question}"

Current Stored Reminders Context:
${JSON.stringify(reminders || [], null, 2)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptContext,
      config: {
        systemInstruction,
      },
    });

    res.json({
      success: true,
      answer: response.text || 'No response generated from AI assistant.',
    });
  } catch (error: any) {
    console.error('Error in /api/ai-assistant:', error);
    res.status(500).json({ error: error.message || 'AI Assistant service error' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
