import { NextRequest, NextResponse } from "next/server";
import pdf from "pdf-parse";

export async function POST(req: NextRequest) {

  const formData = await req.formData();

  const jobDescription = formData.get("jobDescription") as string;

  const resumes = formData.getAll("resumes") as File[];

  let results = [];

  for (const file of resumes) {

    const buffer = Buffer.from(await file.arrayBuffer());

    const data = await pdf(buffer);

    const score = Math.floor(Math.random() * 40) + 60;

    results.push({
      name: file.name,
      score
    });

  }

  results.sort((a, b) => b.score - a.score);

  const ranking = results
    .map((c, i) => `${i + 1}. ${c.name} — ${c.score}/100`)
    .join("\n");

  return NextResponse.json({
    result: ranking
  });

}