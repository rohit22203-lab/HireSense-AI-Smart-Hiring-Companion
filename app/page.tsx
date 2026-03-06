"use client";

import { useState } from "react";

export default function Home() {

  const [jobDescription, setJobDescription] = useState("");
  const [resumes, setResumes] = useState<File[]>([]);

  const [assessment, setAssessment] = useState("");
  const [questions, setQuestions] = useState("");

  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);


  // Medal helper
  const getMedal = (index: number) => {
    if (index === 0) return "🥇";
    if (index === 1) return "🥈";
    if (index === 2) return "🥉";
    return "🏅";
  };


  // Score color
  const getScoreColor = (score: number) => {
    if (score >= 75) return "#22c55e";
    if (score >= 60) return "#f59e0b";
    return "#ef4444";
  };


  // Download report
  const downloadReport = (candidate: any) => {

    const content = `
Candidate: ${candidate.name}
Score: ${candidate.score}

AI Evaluation Report
--------------------
${candidate.report}
`;

    const blob = new Blob([content], { type: "text/plain" });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `${candidate.name}-AI-Hiring-Report.txt`;

    link.click();
  };


  // Generate Hiring Assessment
  const generateAssessment = async () => {

    if (!jobDescription) {
      alert("Please paste a Job Description");
      return;
    }

    setLoading(true);

    const response = await fetch("/api/generate", {
      method: "POST",
      body: JSON.stringify({ jobDescription }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    setAssessment(data.result);

    setLoading(false);
  };


  // Generate Interview Questions
  const generateQuestions = async () => {

    if (!jobDescription) {
      alert("Paste Job Description first");
      return;
    }

    setLoading(true);

    const response = await fetch("/api/generate", {
      method: "POST",
      body: JSON.stringify({
        jobDescription: jobDescription + " Also generate 5 interview questions."
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    setQuestions(data.result);

    setLoading(false);
  };


  // Score ALL Candidates
  const scoreAllCandidates = async () => {

    if (!jobDescription) {
      alert("Paste Job Description first");
      return;
    }

    if (resumes.length === 0) {
      alert("Upload resumes first");
      return;
    }

    setLoading(true);

    const results: any[] = [];

    for (const resume of resumes) {

      const formData = new FormData();

      formData.append("resume", resume);
      formData.append("jobDescription", jobDescription);

      const response = await fetch("/api/score-resume", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      const report = data.result || "";

      const scoreMatch = report.match(/(\d{1,3})/);

      const score = scoreMatch ? parseInt(scoreMatch[0]) : 0;

      results.push({
        name: resume.name,
        score,
        report
      });

    }

    results.sort((a, b) => b.score - a.score);

    setLeaderboard(results);

    setLoading(false);
  };


  return (

    <div
      style={{
        padding: 40,
        fontFamily: "Arial",
        background: "#f5f7fb",
        minHeight: "100vh"
      }}
    >

      <h1 style={{ marginBottom: 30 }}>
        HireSense AI – Smart Hiring Companion
      </h1>


      {/* Job Description */}

      <div
        style={{
          background: "white",
          padding: 20,
          borderRadius: 10,
          marginBottom: 25,
          boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
        }}
      >

        <h3>Paste Job Description</h3>

        <textarea
          rows={6}
          style={{ width: "100%", padding: 10 }}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />

        <br /><br />

        <button onClick={generateAssessment}>
          Generate Assessment
        </button>

      </div>


      {/* Resume Upload */}

      <div
        style={{
          background: "white",
          padding: 20,
          borderRadius: 10,
          marginBottom: 25,
          boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
        }}
      >

        <h3>Upload Candidate Resumes</h3>

        <input
          type="file"
          accept="application/pdf"
          multiple
          onChange={(e) => {
            if (e.target.files) {
              setResumes(Array.from(e.target.files));
            }
          }}
        />

        <br /><br />

        <button onClick={scoreAllCandidates}>
          Score All Candidates
        </button>

      </div>


      {/* Interview Question Generator */}

      <div
        style={{
          background: "white",
          padding: 20,
          borderRadius: 10,
          marginBottom: 25,
          boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
        }}
      >

        <h3>AI Interview Question Generator</h3>

        <button onClick={generateQuestions}>
          Generate Questions
        </button>

      </div>


      {loading && <p>AI is processing...</p>}


      {/* Assessment */}

      {assessment && (

        <div
          style={{
            background: "white",
            padding: 20,
            borderRadius: 10,
            marginBottom: 25
          }}
        >

          <h3>Assessment</h3>

          <pre>{assessment}</pre>

        </div>

      )}


      {/* Leaderboard */}

      {leaderboard.length > 0 && (

        <div
          style={{
            background: "white",
            padding: 20,
            borderRadius: 10,
            marginBottom: 25
          }}
        >

          <h3>Candidate Leaderboard</h3>

          {leaderboard.map((candidate, index) => (

            <div
              key={index}
              style={{
                padding: 20,
                marginBottom: 15,
                borderRadius: 10,
                background: "#f9fafc",
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
              }}
            >

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 10
                }}
              >

                <div style={{ fontSize: 18 }}>
                  {getMedal(index)} <strong>{candidate.name}</strong>
                </div>

                <div
                  style={{
                    fontWeight: "bold",
                    color: getScoreColor(candidate.score)
                  }}
                >
                  {candidate.score}/100
                </div>

              </div>


              {/* Progress Bar */}

              <div
                style={{
                  width: "100%",
                  height: 10,
                  background: "#e5e7eb",
                  borderRadius: 5,
                  marginBottom: 10
                }}
              >

                <div
                  style={{
                    width: `${candidate.score}%`,
                    height: "100%",
                    background: getScoreColor(candidate.score),
                    borderRadius: 5
                  }}
                />

              </div>


              {/* Buttons */}

              <div style={{ display: "flex", gap: 10 }}>

                <button
                  onClick={() => alert(candidate.report)}
                  style={{
                    padding: "6px 12px",
                    background: "#6366f1",
                    color: "white",
                    border: "none",
                    borderRadius: 5,
                    cursor: "pointer"
                  }}
                >
                  Preview Report
                </button>


                <button
                  onClick={() => downloadReport(candidate)}
                  style={{
                    padding: "6px 12px",
                    background: "#10b981",
                    color: "white",
                    border: "none",
                    borderRadius: 5,
                    cursor: "pointer"
                  }}
                >
                  Download Report
                </button>

              </div>

            </div>

          ))}

        </div>

      )}


      {/* Interview Questions */}

      {questions && (

        <div
          style={{
            background: "white",
            padding: 20,
            borderRadius: 10
          }}
        >

          <h3>Interview Questions</h3>

          <pre>{questions}</pre>

        </div>

      )}

    </div>

  );

}