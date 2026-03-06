import Groq from "groq-sdk";

export async function POST(req: Request) {

  const { jd } = await req.json();

  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
  });

  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      {
        role: "user",
        content: `Generate interview questions for this role.

Return:
1. 3 Skill questions
2. 2 Scenario questions
3. 1 Case study

Job Description:
${jd}`
      }
    ]
  });

  return Response.json({
    questions: completion.choices[0].message.content
  });

}