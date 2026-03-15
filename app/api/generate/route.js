import Groq from "groq-sdk";

export async function POST(req) {

  try {

    const { industry, revenue, pain } = await req.json();

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY
    });

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "user",
          content: `You are a B2B consulting expert.

Create a clean, professional business proposal.

Client Details:
Industry: ${industry}
Revenue Size: ${revenue}
Pain Points: ${pain}

Structure the proposal exactly like this:

# Proposal for AI Lead Conversion Optimization

## Company Overview
Write a short paragraph introducing the consulting company and its expertise.

## Problem Breakdown
Explain the client’s problems using bullet points.

## Proposed System Architecture
Describe the solution using numbered points.

## Implementation Plan
Provide a 4-step implementation plan.

## ROI Projection
Provide 3 bullet points explaining expected gains.

## Pricing Options
Provide 3 tiers:
Starter
Professional
Enterprise

## Conclusion
Summarize the benefits and next steps.

Keep it professional, concise, and well structured.
`
        }
      ]
    });

    return Response.json({
      proposal: completion.choices[0].message.content
    });

  } catch (error) {

    console.error(error);

    return Response.json({
      proposal: "Error generating proposal"
    });

  }

}