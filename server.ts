import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;

// Fail-safe check
let ai: GoogleGenAI | null = null;
if (API_KEY) {
  ai = new GoogleGenAI({ apiKey: API_KEY });
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI features might be fallback only.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use increased file-size limits for base64 image transfers
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ limit: "15mb", extended: true }));

  // API Check Endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", aiConfigured: !!API_KEY });
  });

  // ANALYZE ISSUE ENDPOINT (Using Gemini AI)
  app.post("/api/analyze-issue", async (req, res) => {
    try {
      const { title, description, imageBase64, imageMimeType } = req.body;

      if (!title || !description) {
        return res.status(400).json({ error: "Title and description are required." });
      }

      if (!ai) {
        // Fallback mockup if API Key is not set yet
        console.warn("Using fallback local analyzer because Gemini API Key is missing.");
        const categories = ["Road Damage", "Water Leakage", "Waste Management", "Streetlight Failure", "Drainage Problem", "Public Safety", "Other"];
        const priorities = ["Low", "Medium", "High"];
        const depts = ["Road Maintenance", "Water Supply", "Sanitation", "Electrical Department", "Public Works"];
        
        let detectedCat = "Other";
        let assignedDept = "Public Works";
        const descLower = description.toLowerCase() + " " + title.toLowerCase();
        if (descLower.includes("pothole") || descLower.includes("road") || descLower.includes("street")) {
          detectedCat = "Road Damage";
          assignedDept = "Road Maintenance";
        } else if (descLower.includes("leak") || descLower.includes("water") || descLower.includes("pipe")) {
          detectedCat = "Water Leakage";
          assignedDept = "Water Supply";
        } else if (descLower.includes("garbage") || descLower.includes("waste") || descLower.includes("trash") || descLower.includes("dump")) {
          detectedCat = "Waste Management";
          assignedDept = "Sanitation";
        } else if (descLower.includes("light") || descLower.includes("lamp") || descLower.includes("bulb") || descLower.includes("dark")) {
          detectedCat = "Streetlight Failure";
          assignedDept = "Electrical Department";
        } else if (descLower.includes("drain") || descLower.includes("flood") || descLower.includes("sewer")) {
          detectedCat = "Drainage Problem";
          assignedDept = "Public Works";
        }

        const score = descLower.includes("accident") || descLower.includes("danger") || descLower.includes("injury") ? 90 : 55;
        const priority = score > 80 ? "High" : score > 40 ? "Medium" : "Low";

        return res.json({
          category: detectedCat,
          priority: priority,
          department: assignedDept,
          impactScore: score,
          impactReason: "Evaluating fallback model limits. Public safety blockages identified inside safety perimeter.",
          summary: `[Fallback Mode] ${title}: ${description.slice(0, 100)}`
        });
      }

      const prompt = `You are the core AI intelligence engine of a hyperlocal problem-solving app called "Community Hero" (government-tech style). 
Your task is to analyze a local citizen's reported issue to verify, categorize, and prioritize it.

Analyze the following reported issue details:
Title: "${title}"
Description: "${description}"

Determine the most accurate categorization and metadata.
Choose criteria strictly matching the following options:
1. "category": Strictly select one of these categories: "Road Damage", "Water Leakage", "Waste Management", "Streetlight Failure", "Drainage Problem", "Public Safety", or "Other".
2. "priority": Determine priority as either "Low", "Medium", or "High" depending on safety risk, road blockages, or emergency levels.
3. "department": Assign the most suitable department out of: "Road Maintenance", "Water Supply", "Sanitation", "Electrical Department", "Public Works".
4. "impactScore": A score from 0 to 100 indicating the urgency and severity of impact on local communities (where 100 is extremely severe, 0 is negligible).
5. "impactReason": Provide a comprehensive, concise reasoning explaining this specific Impact Score. Base evaluation on:
   - Public Safety Risk
   - Traffic Impact
   - Population Affected
   - Infrastructure Damage
   Example: "Near school, high traffic zone, accident risk."
6. "summary": A concise and readable 1-2 sentence human-friendly summary of the problem and its potential risks.

If an image is attached, inspect the image to verify if it corresponds to the description, flag if it is irrelevant, and use visual evidence to enrich the summary and accuracy of the analysis. Output the analysis in structured JSON matching the requested schema.`;

      const contents: any[] = [prompt];
      if (imageBase64 && imageMimeType) {
        // Strip base64 metadata headers if present
        const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
        contents.push({
          inlineData: {
            data: base64Data,
            mimeType: imageMimeType
          }
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              category: { 
                type: "STRING", 
                enum: ["Road Damage", "Water Leakage", "Waste Management", "Streetlight Failure", "Drainage Problem", "Public Safety", "Other"] 
              },
              priority: { 
                type: "STRING", 
                enum: ["Low", "Medium", "High"] 
              },
              department: { 
                type: "STRING", 
                enum: ["Road Maintenance", "Water Supply", "Sanitation", "Electrical Department", "Public Works"] 
              },
              impactScore: { type: "INTEGER" },
              impactReason: { type: "STRING" },
              summary: { type: "STRING" }
            },
            required: ["category", "priority", "department", "impactScore", "impactReason", "summary"]
          }
        }
      });

      if (!response || !response.text) {
        throw new Error("No response from Gemini API");
      }

      const result = JSON.parse(response.text);
      res.json(result);

    } catch (err: any) {
      console.error("Gemini Analyze Error:", err);
      res.status(500).json({ error: "Failed to analyze the report using AI.", details: err?.message || err });
    }
  });

  // DUPLICATE ISSUE DETECTION ENDPOINT
  app.post("/api/detect-duplicate", async (req, res) => {
    try {
      const { title, description, latitude, longitude, existingIssues } = req.body;

      if (!title || !description || latitude === undefined || longitude === undefined) {
        return res.status(400).json({ error: "Title, description, and location coordinates are required for duplicate analysis." });
      }

      if (!ai || !existingIssues || !Array.isArray(existingIssues) || existingIssues.length === 0) {
        return res.json({
          duplicateFound: false,
          confidence: 0,
          reason: "No other active reports filed nearby to evaluate duplicates."
        });
      }

      // Filter existing issues to only those that are relatively close (coordinates within ~0.03 delta)
      const nearbyIssues = existingIssues.filter((iss: any) => {
        const dLat = Math.abs(iss.latitude - latitude);
        const dLng = Math.abs(iss.longitude - longitude);
        return dLat < 0.03 && dLng < 0.03;
      });

      if (nearbyIssues.length === 0) {
        return res.json({
          duplicateFound: false,
          confidence: 0,
          reason: "No other active reports filed in the immediate vicinity."
        });
      }

      const contextList = nearbyIssues.map((iss, index) => {
        return `Index: ${index} | ID: ${iss.id} | Title: "${iss.title}" | Description: "${iss.description}" | Category: "${iss.aiCategory || ""}" | Coordinates: ${iss.latitude}, ${iss.longitude} | Status: "${iss.status}"`;
      }).join("\n");

      const prompt = `You are the lead AI operations coordinator of City Civic. A resident is submitting a new infrastructure report. We must check if this is a duplicate of a nearby, already-reported active issue.

New Report details:
Title: "${title}"
Description: "${description}"
Coordinates: ${latitude}, ${longitude}

Compare this report against these existing nearby active reports:
${contextList}

Is the new report describing the exact same physical issue or immediately overlapping hazard?
(e.g., "broken street lamp on 5th" and "completely dark street lamp near fifth ave" are duplicate reports).

Response format:
Provide a JSON object with:
- "duplicateFound": boolean. True if a duplicate exists with confidence >= 70%.
- "matchingIndex": integer. The index of the matching duplicate in the list (if duplicateFound is true).
- "confidence": integer (0 to 100). The confidence score that these two describe the identical issue.
- "reason": string. Short summary of similarity or differences (e.g. "Both describe a broken water main on Broadway, 15 meters apart").`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              duplicateFound: { type: "BOOLEAN" },
              matchingIndex: { type: "INTEGER" },
              confidence: { type: "INTEGER" },
              reason: { type: "STRING" }
            },
            required: ["duplicateFound", "confidence", "reason"]
          }
        }
      });

      if (!response || !response.text) {
        throw new Error("No response from Gemini API for duplicates check.");
      }

      const rawResult = JSON.parse(response.text);
      if (rawResult.duplicateFound && rawResult.matchingIndex !== undefined && nearbyIssues[rawResult.matchingIndex]) {
        const matches = nearbyIssues[rawResult.matchingIndex];
        return res.json({
          duplicateFound: true,
          confidence: rawResult.confidence,
          reason: rawResult.reason,
          existingIssue: {
            id: matches.id,
            title: matches.title,
            location: `Latitude: ${matches.latitude.toFixed(4)}, Longitude: ${matches.longitude.toFixed(4)}`,
            status: matches.status
          }
        });
      }

      return res.json({
        duplicateFound: false,
        confidence: rawResult.confidence || 0,
        reason: rawResult.reason || "No matching reports found."
      });

    } catch (err: any) {
      console.error("Duplicate Detection Error:", err);
      res.status(500).json({ error: "Failed to evaluate duplicate issue reports.", details: err?.message || err });
    }
  });

  // AI INSIGHTS GENERATION ENDPOINT
  app.post("/api/ai-insights", async (req, res) => {
    try {
      const { issues } = req.body;

      if (!issues || !Array.isArray(issues)) {
        return res.status(400).json({ error: "Issues array is required for insights." });
      }

      if (!ai || issues.length === 0) {
        // Fallback mock insights
        return res.json({
          affectedLocations: ["Sector 12 Intersection", "Main Market street", "Greenwood Avenue"],
          commonCategories: ["Road Damage (42%)", "Waste Management (28%)", "Drainage Problem (15%)"],
          urgentAreas: ["Sector 12 (Water pipeline breakdown with high risk of water-borne disease)", "Greenwood Avenue (Broken bridge structure)"],
          resolutionTrends: "Issues in Sanitation are resolved fastest (avg. 1.8 days), while Drainage and Road Maintenance take up to 4.5 days due to complex municipal permits.",
          suggestedActions: [
            "Initiate regular stormwater cleaning prior to the monsoon season in highly logged areas.",
            "Schedule road resurfacing for school zones with high impact scores.",
            "Deploy secondary garbage bins and set up morning routine audits in the Main Market area."
          ]
        });
      }

      // Prepare text summary of issues for AI context
      const issueSummaries = issues.map((iss, index) => {
        return `${index + 1}. Title: ${iss.title} | Category: ${iss.aiCategory || iss.category} | Priority: ${iss.aiPriority || iss.priority} | Impact Score: ${iss.aiImpactScore || 50} | Status: ${iss.status} | Location: ${iss.latitude}, ${iss.longitude}`;
      }).join("\n");

      const prompt = `You are the lead urban planner AI analyst for "Community Hero". 
Your role is to analyze a comprehensive list of community-reported infrastructure problems and formulate high-level strategic intelligence.

Analyze the following recent dataset of issues reported by citizens:
${issueSummaries}

Based on this dataset, formulate a professional municipal insights report. Ensure you provide:
1. "affectedLocations": List 3 most affected zones or coordinates based on concentrations of issues.
2. "commonCategories": Give a breakdown of the most common categories represented with their general prevalence.
3. "urgentAreas": Identify at least 2 distinct areas/issues needing emergency, immediate attention with custom reasoning.
4. "resolutionTrends": Summarize key resolution trends, identifying which categories are bottlenecks and why.
5. "suggestedActions": Suggest 3 concrete actionable government policies or operational plans for municipal commissioners.

Provide the response in structured JSON format matching the schema rules requested.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              affectedLocations: {
                type: "ARRAY",
                items: { type: "STRING" }
              },
              commonCategories: {
                type: "ARRAY",
                items: { type: "STRING" }
              },
              urgentAreas: {
                type: "ARRAY",
                items: { type: "STRING" }
              },
              resolutionTrends: { type: "STRING" },
              suggestedActions: {
                type: "ARRAY",
                items: { type: "STRING" }
              }
            },
            required: ["affectedLocations", "commonCategories", "urgentAreas", "resolutionTrends", "suggestedActions"]
          }
        }
      });

      if (!response || !response.text) {
        throw new Error("No response from Gemini API to generate insights.");
      }

      const result = JSON.parse(response.text);
      res.json(result);

    } catch (err: any) {
      console.error("Gemini Insights Error:", err);
      res.status(500).json({ error: "Failed to generate AI insights.", details: err?.message || err });
    }
  });

  // FLOATING AI CHATBOT AGENT ENDPOINT
  app.post("/api/ai-chat", async (req, res) => {
    try {
      const { message, chatHistory, issuesContext } = req.body;

      if (!message) {
        return res.status(400).json({ error: "No user query provided." });
      }

      // Context of current issues to guide accurate responses
      const issuesSummary = Array.isArray(issuesContext) && issuesContext.length > 0
        ? issuesContext.map((iss, index) => {
            return `Issue ${index + 1}:
- ID: "${iss.id}"
- Title: "${iss.title}"
- Description: "${iss.description}"
- Category: "${iss.aiCategory || "Other"}"
- Priority: "${iss.aiPriority || "Medium"}"
- Department: "${iss.aiDepartment || "Unassigned"}"
- Impact Score: ${iss.aiImpactScore || 50}
- Impact Reason: "${iss.aiImpactReason || "N/A"}"
- Status: "${iss.status}"
- Worker: "${iss.assignedWorkerName || "None assigned yet"}"
- Date: "${iss.createdDate}"`;
          }).join("\n\n")
        : "No active community reports registered in the municipality database yet.";

      const historyContext = Array.isArray(chatHistory) && chatHistory.length > 0
        ? chatHistory.map((h: any) => `${h.sender === "user" ? "Citizen" : "Municipal Advisor"}: ${h.text}`).join("\n")
        : "";

      if (!ai) {
        // High-fidelity heuristic fallback if key is missing or system is in mock connection outage
        const lower = message.toLowerCase();
        let reply = "Hello! I am your research advisor. I am operating in steady safe fallback state. How can I assist you with urban operations today?";
        if (lower.includes("status") || lower.includes("complaint") || lower.includes("my report")) {
          reply = "The issues in our database are fully indexed! For example, the Pothole repair on Oak Street has been assigned to the Road Maintenance Team and is being actioned. You can also log in as 'Raj Kumar (Field Worker)' to view operational checklists!";
        } else if (lower.includes("why") || lower.includes("priority")) {
          reply = "Priorities (Low, Medium, High) are evaluated dynamically based on municipal hazard level guidelines: hanging sparking wires trigger High priority because of immediate electrocution risks, while standard lighting flickers trigger Medium.";
        } else if (lower.includes("who") || lower.includes("assigned")) {
          reply = "Road repairs are assigned to the Road Maintenance Team, water leakages to the Water Supply Team, and streetlights to the Electrical Team. Crews are mobilized automatically upon database ingestion.";
        } else if (lower.includes("verify") || lower.includes("community issue") || lower.includes("upvote")) {
          reply = "To verify an issue, simply navigate to the Citizen Dashboard, click 'Details' on any reported issue, and hit 'Upvote' or 'Verify Post'. This unlocks points and reputation badges for you!";
        }
        return res.json({ reply });
      }

      const prompt = `You are "Muni" - the hyper-intelligent, friendly AI Municipal Assistant of the "Community Hero" local government platform.
Your primary role is to act as a direct liaison between citizens and the field dispatch teams, guiding them on issues status, priority weighting, and platform usage.

Here is the current state of reported issues in our municipality:
====================================================
${issuesSummary}
====================================================

Using this issue context, answer the citizen's query. Follow these guidelines:
- If they ask about status of a particular report, search the context by street, title, or keywords and summarize: current state ("Reported", "Verified", "Assigned", "In Progress", or "Resolved"), assigned worker, and estimated resolution timeline if available.
- If they ask why a report is High priority, explain the risk criteria (such as public safety risks, traffic blockages, or density of affected citizens).
- If they ask how to report or verify issues, explain they can click the floating "Report Hazard" button, define a title, description, location, upload a photo, and let AI triage it. They can upvote other reports to help prioritize them.
- Speak in a highly helpful, objective, polite, and professional city commissioner/dispatcher tone. Keep responses conversational and scannable. Do not refer to database IDs directly unless helpful, refer to them by their street names or titles.

Recent conversation history:
${historyContext}

Citizen: "${message}"
Municipal Advisor:`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });

      if (!response || !response.text) {
        throw new Error("No response string from Gemini.");
      }

      res.json({ reply: response.text });

    } catch (err: any) {
      console.error("Gemini Chatbot Error:", err);
      res.status(500).json({ error: "Failed to compute response from AI Assistant.", details: err?.message || err });
    }
  });

  // Setup Vite Dev Server / Static Asset Hosting
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite middleware for development");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static production assets");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
