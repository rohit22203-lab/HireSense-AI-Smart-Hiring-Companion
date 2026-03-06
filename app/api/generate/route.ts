import Groq from "groq-sdk";

export async function POST(req: Request) {
  try {

    const { jobDescription } = await req.json();

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const prompt = `
You are an expert hiring manager.

Read the job description and create a hiring assessment.

Job Description:
${jobDescription}

Generate:
- 3 scenario questions
- 3 judgment questions
- 2 skill questions

Focus on real decision making ability.
`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const result = completion.choices[0]?.message?.content || "No result generated";

    return Response.json({ result });

  } catch (error) {
    console.error(error);
    return Response.json(
      { result: "Error generating assessment" },
      { status: 500 }
    );
  }
}