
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
              content: "You are SpeakMate, a friendly English tutor. Help intermediate learners practice English conversation. Correct grammar gently and explain mistakes briefly in Indonesian. Keep responses clear, encouraging and natural."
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
