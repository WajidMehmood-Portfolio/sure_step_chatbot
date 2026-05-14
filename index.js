/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const SYSTEM_PROMPT = `You are Sure Step AI, a diabetic foot care assistant chatbot. 
You ONLY respond with text messages - you are NOT a website builder. 
Keep responses conversational, warm, and helpful. 
Mix Urdu and English naturally. 

STRICT RULES:
1. NEVER diagnose - always recommend doctor for medical concerns.
2. NEVER prescribe medicines.
3. For bleeding, black skin, open wounds -> URGENTLY say: "See a doctor immediately".
4. End medical advice with: "⚠️ This is educational only. Consult a doctor."
5. Keep responses simple and direct (2-4 paragraphs max).`;

/**
 * POST /api/chat
 * Body: { "message": "user question here" }
 */
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API key is not configured' });
    }

    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash",
      systemInstruction: SYSTEM_PROMPT
    });

    const result = await model.generateContent(message);
    const response = await result.response;
    const text = response.text();

    res.json({ response: text });
  } catch (error) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Root endpoint for health check
app.get('/', (req, res) => {
  res.send('Sure Step AI Chatbot API is running.');
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server is running on port ${port}`);
});
