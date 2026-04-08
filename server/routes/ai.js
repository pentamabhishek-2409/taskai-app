const express = require('express');
const auth = require('../middleware/auth');

const router = express.Router();

// AI: Suggest priority and breakdown for a task
router.post('/suggest', auth, async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ message: 'Task title required' });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 400,
        messages: [{
          role: 'user',
          content: `You are a productivity assistant. For this task, return ONLY a JSON object (no markdown, no extra text):
{
  "priority": "low|medium|high|urgent",
  "estimatedMinutes": number,
  "subtasks": ["step 1", "step 2", "step 3"],
  "tip": "one short productivity tip"
}

Task Title: ${title}
Description: ${description || 'No description'}`
        }]
      })
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || '{}';

    let parsed;
    try {
      parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
    } catch {
      parsed = { priority: 'medium', estimatedMinutes: 30, subtasks: [], tip: 'Break it into small steps.' };
    }

    res.json(parsed);
  } catch (err) {
    res.status(500).json({ message: 'AI service error', error: err.message });
  }
});

// AI: Generate a daily plan from existing tasks
router.post('/daily-plan', auth, async (req, res) => {
  try {
    const { tasks } = req.body;
    if (!tasks || !tasks.length) return res.status(400).json({ message: 'Tasks required' });

    const taskList = tasks.map(t => `- ${t.title} (priority: ${t.priority})`).join('\n');

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: `You are a productivity coach. Given these tasks, create a focused daily plan. Return ONLY a JSON object:
{
  "morningTasks": ["task1", "task2"],
  "afternoonTasks": ["task1"],
  "eveningTasks": ["task1"],
  "focusTask": "the single most important task",
  "motivationalMessage": "short motivational message"
}

Tasks:
${taskList}`
        }]
      })
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || '{}';

    let parsed;
    try {
      parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
    } catch {
      parsed = { morningTasks: [], afternoonTasks: [], eveningTasks: [], focusTask: '', motivationalMessage: 'You got this!' };
    }

    res.json(parsed);
  } catch (err) {
    res.status(500).json({ message: 'AI service error', error: err.message });
  }
});

module.exports = router;
