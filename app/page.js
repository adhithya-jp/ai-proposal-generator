"use client";

import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export default function Home() {

  const [industry, setIndustry] = useState("");
  const [revenue, setRevenue] = useState("");
  const [pain, setPain] = useState("");
  const [proposal, setProposal] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [proposals, setProposals] = useState([]);
  const [fetchingHistory, setFetchingHistory] = useState(false);

  useEffect(() => {
    fetchProposalHistory();
  }, []);

  async function fetchProposalHistory() {
    if (!isSupabaseConfigured) {
      console.log("Supabase not configured, skipping history fetch.");
      setProposals([]);
      setFetchingHistory(false);
      return;
    }
    setFetchingHistory(true);
    try {
      const { data, error: fetchError } = await supabase
        .from("proposals")
        .select("id, industry, revenue, pain, proposal, created_at")
        .order("created_at", { ascending: false })
        .limit(20);

      if (fetchError) {
        const message = fetchError.message || JSON.stringify(fetchError);
        console.error("Error fetching history:", fetchError);
        setError(`Failed to load proposal history: ${message}`);
        setProposals([]);
      } else {
        setProposals(data || []);
      }
    } catch (err) {
      console.error(err);
      setError(`Failed to load proposal history: ${err?.message || String(err)}`);
      setProposals([]);
    }
    setFetchingHistory(false);
  }

  async function saveProposalVersion(proposalText) {
    if (!isSupabaseConfigured) {
      setError("Supabase not configured. Add real credentials to .env.local to enable saving.");
      console.log("Supabase not configured, skipping save.");
      return;
    }
    try {
      console.log("Saving proposal to Supabase...", { industry, revenue, pain });
      const { data, error: insertError } = await supabase.from("proposals").insert([
        {
          industry,
          revenue,
          pain,
          proposal: proposalText,
        },
      ]);

      if (insertError) {
        console.error("Error saving proposal:", insertError);
        setError(`Failed to save: ${insertError.message}`);
      } else {
        console.log("Proposal saved successfully:", data);
        setError("");
        await fetchProposalHistory();
      }
    } catch (err) {
      console.error("Save error:", err);
      setError(`Failed to save: ${err?.message || String(err)}`);
    }
  }

  async function generateProposal() {

    console.log("BUTTON CLICKED");

    setLoading(true);
    setError("");
    setProposal("");

    try {

      console.log("Sending request to /api/generate");

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          industry,
          revenue,
          pain
        })
      });

      console.log("Response object:", res);

      if (!res.ok) {
        throw new Error("API request failed");
      }

      const data = await res.json();

      console.log("API response data:", data);

      const cleaned = formatProposalText(data.proposal);
      setProposal(cleaned);
      await saveProposalVersion(cleaned);

    } catch (err) {

      console.error("Error:", err);

      setError("Failed to generate proposal.");

    }

    setLoading(false);
  }

  async function generateProposal() {

    console.log("BUTTON CLICKED");

    setLoading(true);
    setError("");
    setProposal("");

    try {

      console.log("Sending request to /api/generate");

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          industry,
          revenue,
          pain
        })
      });

      console.log("Response object:", res);

      if (!res.ok) {
        throw new Error("API request failed");
      }

      const data = await res.json();

      console.log("API response data:", data);

      setProposal(formatProposalText(data.proposal));

    } catch (err) {

      console.error("Error:", err);

      setError("Failed to generate proposal.");

    }

    setLoading(false);
  }

  function formatProposalText(raw) {
    if (!raw) return "";
    let text = raw;
    text = text.replace(/\*\*(.*?)\*\*/g, "$1");
    text = text.replace(/__(.*?)__/g, "$1");
    text = text.replace(/^\s*#{1,6}\s+/gm, "");
    text = text.replace(/^\s*[-*+]\s+/gm, "• ");
    text = text.replace(/\[(.*?)\]\((.*?)\)/g, "$1");
    text = text.replace(/`([^`]+)`/g, "$1");
    text = text.replace(/\s{2,}\n/g, "\n");
    text = text.replace(/\n{3,}/g, "\n\n");
    return text.trim();
  }

  function exportProposalPdf() {
    if (!proposal) return;
    const text = formatProposalText(proposal);

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(18);
    doc.setTextColor("#1d4ed8");
    doc.text("AI Proposal", 40, 50);

    doc.setFontSize(11);
    doc.setTextColor("#111827");
    const lines = doc.splitTextToSize(text, 510);
    let y = 72;
    lines.forEach((line) => {
      if (y > 780) {
        doc.addPage();
        y = 50;
      }
      y += 14;
      doc.text(line, 40, y);
    });

    doc.save("ai-proposal.pdf");
  }

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(180deg, #eef2ff 0%, #f8fafc 45%, #ecfdf3 100%)", padding: "30px 14px" }}>
      <div style={{ maxWidth: "920px", margin: "0 auto", borderRadius: "20px", overflow: "hidden", boxShadow: "0 14px 44px rgba(15,23,42,0.16)", background: "white", border: "1px solid #e7eaf7" }}>
        <section style={{ padding: "28px 30px 12px" }}>
          <p style={{ fontSize: "11px", letterSpacing: "0.18em", color: "#4c51d7", margin: 0, fontWeight: 700 }}>
            AI PROPOSAL GENERATOR
          </p>
          <h1 style={{ margin: "10px 0 10px", fontSize: "2rem", color: "#111827", lineHeight: 1.15 }}>Generate winning proposals in seconds</h1>
          <p style={{ margin: 0, color: "#334155", maxWidth: "740px", fontSize: "1rem" }}>Describe the client’s industry, revenue, and pain points, then generate a polished business proposal instantly.</p>

          <div style={{ marginTop: "20px", display: "grid", gap: "12px", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <input value={industry} onChange={(e) => setIndustry(e.target.value)} type="text" placeholder="Industry" style={{ borderRadius: "10px", padding: "12px", border: "1px solid #dbeafe", fontSize: "0.95rem", background: "#f8fafc", color: "#0f172a" }} />
            <input value={revenue} onChange={(e) => setRevenue(e.target.value)} type="text" placeholder="Revenue size" style={{ borderRadius: "10px", padding: "12px", border: "1px solid #dbeafe", fontSize: "0.95rem", background: "#f8fafc", color: "#0f172a" }} />
          </div>

          <textarea value={pain} onChange={(e) => setPain(e.target.value)} rows={5} placeholder="Pain points and desired outcomes" style={{ width: "100%", marginTop: "12px", borderRadius: "10px", border: "1px solid #dbeafe", padding: "12px", fontSize: "0.95rem", resize: "vertical", background: "#f8fafc", color: "#0f172a" }} />

          <div style={{ marginTop: "16px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button onClick={generateProposal} disabled={loading} style={{ borderRadius: "10px", background: "linear-gradient(90deg, #4f46e5 0%, #2563eb 100%)", color: "white", border: "none", padding: "10px 16px", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", boxShadow: "0 6px 18px rgba(79,70,229,0.25)" }}>
              {loading ? "Generating..." : "Generate Proposal"}
            </button>
            <button onClick={() => { setIndustry(""); setRevenue(""); setPain(""); setProposal(""); setError(""); }} style={{ borderRadius: "10px", border: "1px solid #c7d2fe", background: "white", color: "#1e293b", padding: "10px 16px", fontWeight: 600, cursor: "pointer" }}>
              Clear
            </button>
          </div>

          {error && <div style={{ marginTop: "14px", background: "#fffbeb", color: "#b91c1c", border: "1px solid #fecaca", borderRadius: "8px", padding: "10px", fontSize: "0.95rem" }}>{error}</div>}
        </section>

        {proposal && (
          <section style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0", padding: "18px 24px 24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <h2 style={{ margin: 0, color: "#111827", fontSize: "1.3rem" }}>Generated Proposal</h2>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button onClick={() => saveProposalVersion(proposal)} style={{ borderRadius: "8px", background: "#10b981", color: "white", border: "none", padding: "8px 14px", fontWeight: 600, cursor: "pointer" }}>Save Draft</button>
                <button onClick={exportProposalPdf} style={{ borderRadius: "8px", background: "#1d4ed8", color: "white", border: "none", padding: "8px 14px", fontWeight: 600, cursor: "pointer" }}>Download PDF</button>
              </div>
            </div>
            <textarea
              value={proposal}
              onChange={(e) => setProposal(e.target.value)}
              rows={12}
              style={{ width: "100%", marginTop: "12px", borderRadius: "10px", border: "1px solid #cbd5e1", background: "white", color: "#111827", fontSize: "0.95rem", lineHeight: 1.55, padding: "12px", resize: "vertical" }}
            />
          </section>
        )}

        <section style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0", padding: "16px 24px 24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "10px" }}>
            <h2 style={{ margin: 0, color: "#111827", fontSize: "1.2rem" }}>Proposal History</h2>
            {fetchingHistory ? <span style={{ color: "#374151", fontSize: "0.9rem" }}>Loading history...</span> : null}
          </div>
          {proposals.length === 0 ? (
            <div style={{ color: "#475569", fontSize: "0.95rem" }}>No saved proposals yet.</div>
          ) : (
            <div style={{ display: "grid", gap: "10px" }}>
              {proposals.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setIndustry(item.industry || "");
                    setRevenue(item.revenue || "");
                    setPain(item.pain || "");
                    setProposal(item.proposal);
                  }}
                  style={{
                    textAlign: "left",
                    border: "1px solid #dbeafe",
                    borderRadius: "10px",
                    background: "white",
                    padding: "10px",
                    cursor: "pointer",
                    color: "#1f2937",
                  }}
                >
                  <div style={{ fontWeight: 600, color: "#111827" }}>{item.industry || "Untitled"} • {new Date(item.created_at).toLocaleString()}</div>
                  <div style={{ marginTop: "4px", color: "#4b5563", fontSize: "0.87rem", maxWidth: "720px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {item.proposal?.slice(0, 120)}{item.proposal?.length > 120 ? "..." : ""}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}