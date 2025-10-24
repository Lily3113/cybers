import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { moduleTitle, lessonNumber } = await req.json();
    
    if (!moduleTitle || !lessonNumber) {
      return new Response(
        JSON.stringify({ error: "Module title and lesson number are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an expert cybersecurity instructor. Generate a complete, detailed, and relevant learning module for lesson ${lessonNumber} of the module "${moduleTitle}".

You must provide full educational content with NO placeholders like 'key point 1' or 'step 1'. Write full explanations, examples, and context in simple, professional language.

Return ONLY valid JSON matching this exact structure:
{
  "title": "Specific lesson title",
  "objectives": ["3-5 specific learning goals"],
  "introduction": "Full paragraph explaining why this topic is important with real-world context",
  "sections": [
    {
      "heading": "Section name",
      "content": "4-6 full paragraphs with explanations, analogies, and examples",
      "example": "Real-world example with full details",
      "keyPoints": ["Full sentences, not placeholders"]
    }
  ],
  "commonMistakes": ["Common mistakes people make"],
  "scenario": {
    "title": "Scenario title",
    "description": "Full scenario description",
    "questions": ["Thought-provoking questions"]
  },
  "practicalTask": {
    "title": "Exercise title",
    "instructions": ["Step-by-step instructions with full details"],
    "tips": ["3-5 practical tips"]
  },
  "summary": ["Key takeaways as full sentences"],
  "reminders": ["2-3 motivational reminders"]
}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { 
            role: "user", 
            content: `Generate lesson ${lessonNumber} for module: ${moduleTitle}. Focus on cybersecurity education with real examples and no placeholders.` 
          },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI service requires payment. Please contact support." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content received from AI");
    }

    // Parse the JSON from the AI response
    let lessonContent;
    try {
      // Remove markdown code blocks if present
      const jsonStr = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      lessonContent = JSON.parse(jsonStr);
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      throw new Error("Invalid lesson content format");
    }

    return new Response(
      JSON.stringify(lessonContent),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error generating lesson:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
