
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const { issue_type, description, issue_id } = await req.json();

        if (!OPENAI_API_KEY) {
            throw new Error('Missing OPENAI_API_KEY');
        }

        // 1. Construct Prompt
        const prompt = `
    You are a maintenance expert for a PG (Paying Guest) Accommodation.
    Analyze the following maintenance issue and provide a structured JSON response.
    
    Issue Type: ${issue_type}
    Description: ${description}
    
    Required Output JSON Format:
    {
      "tasks": ["step 1", "step 2"],
      "tools_required": ["tool 1", "tool 2"],
      "estimated_time_hours": number,
      "skill_required": "string",
      "safety_precautions": ["precaution 1", "precaution 2"]
    }
    `;

        // 2. Call OpenAI
        const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENAI_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [
                    { role: 'system', content: 'You are a helpful assistant that outputs only valid JSON.' },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.5,
            }),
        });

        const aiData = await aiResponse.json();
        const content = aiData.choices[0].message.content;

        // Parse JSON safely
        let requirements;
        try {
            requirements = JSON.parse(content);
        } catch (e) {
            requirements = { error: "Failed to parse AI response", raw: content };
        }

        // 3. Update Database (Optional logic: You can return data to client OR update DB directly)
        // Here we return it to the client, and the client/database trigger can save it.
        // For this example, we return it so the caller can verify/save it.

        return new Response(JSON.stringify(requirements), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });

    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        });
    }
});
