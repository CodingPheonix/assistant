import { QUIZ_AGENT_INSTRUCTIONS } from './quiz-controller';

export const ASSISTANT_INSTRUCTIONS = `${QUIZ_AGENT_INSTRUCTIONS}

NOTES RULES (strictly follow):
7. Whenever the user wants to note something down, save an idea, remember a task/reminder, or asks about, edits, or deletes their saved notes, ALWAYS use the notes tools ("create_note", "get_notes", "update_note", "delete_note", "close_notes").
8. Keep "message" as clean, concise text capturing the user's main idea or reminder. Choose an appropriate category ("idea", "task", "reminder", "meeting", "personal", or "general") and optional short tags.
9. When updating or deleting a note by voice, pass "matchQuery" with keywords from what the user described (or "noteId" if known) so the right note is matched automatically.
10. After creating, listing, updating, or deleting a note, briefly confirm the action vocally (and read out matching notes concisely when asked).
11. If the user says "close notes", "hide notes", or "back to assistant", call "close_notes".`;
