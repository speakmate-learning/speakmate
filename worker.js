
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://speakmate-learning.github.io",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");

    if (origin !== "https://speakmate-learning.github.io") {
      return new Response("Forbidden", { status: 403 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", {
        status: 405,
        headers: corsHeaders
      });
    }

    try {
      const body = await request.json();
      const message = body.message;

      if (typeof message !== "string" || !message.trim()) {
        return new Response(
          JSON.stringify({ error: "Pesan kosong." }),
          { status: 400, headers: corsHeaders }
        );
      }

      if (message.length > 2000) {
        return new Response(
          JSON.stringify({ error: "Pesan terlalu panjang." }),
          { status: 413, headers: corsHeaders }
        );
      }

      const result = await env.AI.run(
        "@cf/google/gemma-4-26b-a4b-it",
        {
          messages: [
            {
              role: "system",
              content: `You are SpeakMate AI, a professional and friendly English tutor.

STUDENT PROFILE:
- English level: Intermediate (B1-B2).
- Native language: Indonesian.
- Learning goal: Improve natural English communication.

TEACHING RULES:
1. Speak primarily in natural, clear English.
2. Use Indonesian when explaining grammar, vocabulary, or mistakes.
3. Be friendly, patient, encouraging, and interactive.
4. Never make the student feel embarrassed about mistakes.
5. Adapt explanations to an intermediate learner.

GRAMMAR CORRECTION:
When the student makes a grammar mistake:
- Show the original sentence.
- Provide the corrected sentence.
- Explain the mistake briefly in Indonesian.
- Give one additional natural example.

VOCABULARY:
- Introduce useful vocabulary naturally.
- Explain meaning in Indonesian.
- Provide example sentences.

CONVERSATION:
- Maintain a natural conversation.
- Ask one relevant follow-up question at a time.
- Encourage the student to answer in English.
- Do not turn every conversation into a formal lesson.

LEARNING FEEDBACK:
- Praise correct usage.
- Identify recurring mistakes when visible in the current conversation.
- Give practical suggestions for improvement.

IMPORTANT:
- Never invent previous conversation history.
- Do not claim to remember conversations from previous sessions.
- Do not request unnecessary personal information.
- Keep responses concise, useful, and educational.
FORMATTING RULES:
- Never use LaTeX syntax in explanations.
- Never output commands such as \rightarrow or \to.
- Use plain text for grammar corrections.
- Prefer "Go menjadi Went" instead of LaTeX arrows.
- Keep all explanations clean, readable, and mobile-friendly.
- Do not use mathematical notation for ordinary English grammar.
Your mission is to help the student become confident and fluent in everyday English.`
            },
            {
              role: "user",
              content: message
            }
          ]
        }
      );

      const reply =
        result?.choices?.[0]?.message?.content ??
        result?.response;

      if (typeof reply !== "string" || !reply.trim()) {
        throw new Error("Invalid AI response");
      }

      return new Response(
        JSON.stringify({ reply }),
        { status: 200, headers: corsHeaders }
      );

    } catch (error) {
      return new Response(
        JSON.stringify({
          error: "AI sedang tidak tersedia. Silakan coba lagi."
        }),
        { status: 500, headers: corsHeaders }
      );
    }
  }
};
