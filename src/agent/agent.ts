import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import {
  cli,
  defineAgent,
  type JobContext,
  ServerOptions,
  voice,
} from '@livekit/agents';
import * as google from '@livekit/agents-plugin-google';

dotenv.config({ path: '.env.local' });
dotenv.config();

const useLiveKit = process.env.USE_LIVEKIT === 'true';

class GeminiVoiceAssistant extends voice.Agent {
  constructor() {
    super({
      instructions:
        'You are a helpful, concise voice assistant. Respond naturally in conversation.',
    });
  }
}

export default defineAgent({
  entry: async (ctx: JobContext) => {
    const session = new voice.AgentSession({
      llm: new google.beta.realtime.RealtimeModel({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        voice: 'Puck',
        instructions:
          'You are a helpful, concise voice assistant. Respond naturally in conversation.',
      }),
    });

    await session.start({
      agent: new GeminiVoiceAssistant(),
      room: ctx.room,
    });

    await ctx.connect();

    session.generateReply({
      instructions: 'Greet the user briefly and ask how you can help today.',
    });
  },
});

if (!useLiveKit) {
  console.log('USE_LIVEKIT is false — skipping LiveKit agent worker.');
} else {
  cli.runApp(
    new ServerOptions({
      agent: fileURLToPath(import.meta.url),
      agentName: process.env.LIVEKIT_AGENT_NAME || 'gemini-voice-agent',
    })
  );
}
