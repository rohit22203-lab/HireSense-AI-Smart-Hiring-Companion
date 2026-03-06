import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import pdfParse from "pdf-parse";

export const runtime = "nodejs";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: NextRequest) {
  try {

    const formData = await req.formData();

    const resumeFile = formData.get("resume") as File;
    const jobDescription = formData.get("jobDescription") as string;

    if (!resumeFile) {
      return NextResponse.json({
        result: "No resume uploaded",
      });
    }

    // Convert file to buffer
    const bytes = await resumeFile.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Parse PDF
    const pdfData = await pdfParse(buffer);
    const resumeText = pdfData.text;

    // Safety check
    if (!resumeText) {
      return NextResponse.json({
        result: "Could not read resume text",
      });
    }

    const prompt = `
You are an AI hiring assistant.

IMPORTANT RULES:
- ONLY analyze the resume provided below.
- DO NOT create fictional candidates.
- Extract the candidate name from the resume text.
- If the name is not clearly found, write: "Name not found in resume".
- DO NOT invent job titles or experience.

Evaluate the candidate strictly based on the resume content.

Return the result in this format:

Candidate Name:

Overall Match Score (1-100):

Key Strengths:
- bullet points

Missing Skills:
- bullet points

Hiring Recommendation:
Short explanation

----------------------------------------

Job Description:
${jobDescription}

----------------------------------------

Resume Text:
${resumeText}

`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const result = completion.choices[0]?.message?.content || "No AI response";

    return NextResponse.json({
      result,
    });

  } catch (error) {

    console.error("Resume scoring error:", error);

    return NextResponse.json({
      result: "Error scoring resume. Check server console.",
    });
  }
}