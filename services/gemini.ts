import { GoogleGenAI, Type, Schema } from '@google/genai';
import { Tour, Checkpoint } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- SCHEMAS ---

// 1. Skeleton Schema
const tourSkeletonSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    location_intro: { 
      type: Type.STRING, 
      description: "One short, evocative sentence describing the location." 
    },
    checkpoints: {
      type: Type.ARRAY,
      description: "List of checkpoints",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          title: { type: Type.STRING },
          short_label: { type: Type.STRING },
          order: { type: Type.INTEGER }
        },
        required: ["id", "title"]
      }
    }
  },
  required: ["location_intro", "checkpoints"]
};

// 2. Enrichment Schema
const enrichmentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.INTEGER },
    summary: { type: Type.STRING },
    things_to_notice: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING }
    },
    questions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 short, intriguing questions for the user to ask."
    }
  },
  required: ["id", "summary", "things_to_notice", "questions"]
};

// --- FUNCTIONS ---

export const generateItinerarySkeleton = async (locationInput: string): Promise<Tour> => {
  const model = 'gemini-2.5-flash';
  const prompt = `You are an expert tour guide planning an efficient walking tour. Create a logical route for "${locationInput}" where checkpoints are visited in a walkable sequence to minimize travel time.
  Output JSON with:
  1. location_intro: One short, engaging sentence introducing the city/place.
  2. checkpoints: 5–8 must-see spots ordered strictly by their geographic walking path. Each: {id, title, short_label, order}.
  No individual checkpoint summaries yet. JSON only.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: tourSkeletonSchema,
      }
    });

    const text = response.text || "{}";
    const partialResponse = JSON.parse(text);
    
    const safeCheckpoints = (partialResponse.checkpoints || []).map((cp: any, index: number) => ({
        ...cp,
        order: cp.order ?? (index + 1),
        summary: "Loading summary...", 
        lookFor: [],
        detailedDescription: "Loading details...",
        suggestedQuestions: ["What is this place?", "Why is it famous?", "Tell me a fun fact"]
    }));

    if (safeCheckpoints.length === 0) {
        throw new Error("No checkpoints returned");
    }

    return {
        locationName: locationInput,
        description: partialResponse.location_intro || "Your custom itinerary is ready.",
        checkpoints: safeCheckpoints
    } as Tour;

  } catch (error) {
    console.error("Skeleton generation failed:", error);
    return {
        locationName: locationInput,
        description: "We are having trouble generating the tour right now.",
        checkpoints: []
    };
  }
};

export const enrichCheckpoint = async (locationName: string, checkpoint: Checkpoint): Promise<Partial<Checkpoint>> => {
    try {
        if (checkpoint.order === 1) {
            const model = 'gemini-2.5-flash';
            const prompt = `Enrich "${checkpoint.title}" in "${locationName}".
            ID: ${checkpoint.id}
            Tasks:
            1. summary: Write max 2 sentences (approx 30 words).
            2. things_to_notice: List 2 quick visual details.
            3. questions: List 3 short, intriguing questions.
            Output strictly valid JSON matching the schema.`;

            const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: enrichmentSchema,
                    temperature: 0.3,
                    maxOutputTokens: 1000
                }
            });

            const data = JSON.parse(response.text || "{}");
            return {
                summary: data.summary,
                lookFor: data.things_to_notice || [],
                detailedDescription: `${checkpoint.title} in ${locationName}. Explore the surroundings.`,
                suggestedQuestions: data.questions || ["What is this?", "History?", "Fun facts?"]
            };
        }

        const model = 'gemini-3-pro-preview';
        const prompt = `You are the enrichment agent. Given a monument name and a checkpoint title, output JSON with: {id, summary (2 sentences), things_to_notice (max 3 bullet points), questions (3 short follow-up questions)}. Keep the response concise and factual.
        
        Monument Name: ${locationName}
        Checkpoint Title: ${checkpoint.title}
        ID: ${checkpoint.id}`;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: enrichmentSchema
            }
        });

        const data = JSON.parse(response.text || "{}");
        return {
            summary: data.summary,
            lookFor: data.things_to_notice || [],
            detailedDescription: `${checkpoint.title} in ${locationName}. A significant location worthy of exploration.`,
            suggestedQuestions: data.questions || ["What is the history here?", "What are the key features?", "Why is this significant?"]
        };
    } catch (e) {
        console.warn(`Failed to enrich checkpoint ${checkpoint.title}`, e);
        return {
            summary: "Information currently unavailable.",
            lookFor: ["Details unavailable"],
            detailedDescription: "Could not load detailed history.",
            suggestedQuestions: ["What happened here?", "Who built this?", "Is it old?"]
        };
    }
};

export const analyzeCheckpointImage = async (base64Image: string, context: string, promptOverride?: string): Promise<string> => {
  try {
    const matches = base64Image.match(/^data:(.+);base64,(.+)$/);
    const mimeType = matches ? matches[1] : 'image/jpeg';
    const data = matches ? matches[2] : base64Image;

    const promptText = promptOverride || `Analyze this image captured at "${context}" as a thoughtful cultural guide and visual historian.

Respond in clean Markdown with the following structure:

**What You’re Seeing**  
1–2 vivid sentences that ground the viewer in the scene and briefly situate it in its architectural or historical context.

**Key Features to Notice**  
3–5 concise bullet points highlighting visually important elements such as materials, forms, motifs, construction techniques, or stylistic influences.

**A Detail Most Visitors Miss**  
One subtle or easily overlooked detail, explained in a way that makes the viewer feel observant, curious, and rewarded for noticing it.

Tone & Constraints:
- Friendly, calm, and curious — never academic or robotic
- No unnecessary technical jargon
- Avoid generic or obvious descriptions
- Prioritize clarity and insight over exhaustiveness
- Total response up to 150 words`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', 
      contents: {
        parts: [
          { inlineData: { mimeType, data } },
          { text: promptText }
        ]
      },
    });

    return response.text || "I see the image, but I'm having trouble analyzing the specific details right now.";
  } catch (e) {
    console.error("Analysis failed", e);
    return "I couldn't analyze that image clearly.";
  }
};

export const generateAnnotatedImage = async (base64Image: string, context?: string): Promise<string | undefined> => {
  try {
    const matches = base64Image.match(/^data:(.+);base64,(.+)$/);
    const mimeType = matches ? matches[1] : 'image/jpeg';
    const data = matches ? matches[2] : base64Image;

    const freshAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Role:
You are an expert architectural illustrator, visual historian, and museum sketch artist creating a plate for a high-end historical field journal.

Task:
Reinterpret the provided photograph as an expressive, high-contrast architectural field study illustration that prioritizes storytelling, clarity, and visual hierarchy over realism.

Illustration Style (Non-Negotiable):
- Medium: Graphite + ink sketch on textured, off-white archival paper
- Linework: Confident hand-drawn lines with visible pressure variation; bold primary outlines and finer secondary details
- Shading: Cross-hatching and contour hatching with strong contrast and intentional negative space
- Finish: Clearly hand-drawn, slightly imperfect, observational in nature
- Do NOT produce photorealism, smooth rendering, or flat contrast

Color & Wash:
- Apply selective, translucent watercolor washes only where they add meaning
- Use warm sepia and sandstone tones for stone
- Muted terracotta for carvings or symbolic elements
- Soft sage or oxidized green for aged metals
- Subtle antique gold hints for sacred or ceremonial details
- Keep large areas of white paper visible; color should guide the eye, not fill the frame

Composition & Focus:
- Intentionally crop to emphasize 3–4 architecturally significant features
- Leave generous negative space around annotations
- Allow slight perspective exaggeration to enhance depth
- Avoid rigid symmetry; this should feel like an on-site observational sketch

Annotations:
- Add exactly 3 or 4 annotations directly on the illustration
- Text style: Handwritten architectural block lettering, ink-like graphite, slightly imperfect
- Each annotation must be 15–25 words, written in full descriptive sentences
- Explain material, technique, cultural influence, or historical era (museum-label quality)
- Avoid generic labels or single-word descriptions
- Connect annotations using hand-drawn curved arrows with a natural, slightly wobbly stroke

Overall Mood & Intent:
- Scholarly, curious, reverent, and visually rich
- Feels like a museum exhibition plate, UNESCO field notebook, or collector’s travel journal
- This is interpretation and emphasis, not documentation

Context:
${context}

Final Check:
If the illustration looks safe, flat, or generic, push contrast, expressiveness, and editorial focus further until it feels worth saving.`;

    const response = await freshAi.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          { inlineData: { mimeType, data } },
          { text: prompt }
        ]
      },
      config: {
        imageConfig: { aspectRatio: "4:3" }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } catch (e) {
    console.warn("Annotation image generation failed", e);
    return undefined;
  }
  return undefined;
};

export const createChatSession = (checkpoint: Checkpoint) => {
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `
      Your current context is the location: ${checkpoint.title}. 
      Hidden Context: ${checkpoint.detailedDescription}.
      The user has just arrived. Answer their questions about what they are seeing. 
      Keep answers concise (max 2-3 sentences) unless asked for more depth. 
      Be immersive.
      `,
    }
  });
};

export const generateTourRecap = async (location: string, checkpoints: Checkpoint[]): Promise<{ summary: string; journalStory: string; entries: Record<number, string> }> => {
  try {
      const simplifiedCheckpoints = checkpoints.map(c => ({ id: c.id, title: c.title, desc: c.summary }));
      
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `
            Role: You are a sentimental traveler writing a VERY SHORT summary.
            Input Data: ${JSON.stringify(simplifiedCheckpoints)}
            Output JSON:
            1. summary: Max 10 words. Absolutely no more. (e.g., "A magical walk through history.")
            2. journalStory: Max 8 words. (e.g., "Paris revealed its secrets today.")
            3. entries: { id, text }. FIRST PERSON. Max 20 words per entry.
          `,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
               type: Type.OBJECT,
               properties: {
                 summary: { type: Type.STRING },
                 journalStory: { type: Type.STRING },
                 entries: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.INTEGER },
                            text: { type: Type.STRING }
                        }
                    }
                 }
               }
            }
          }
      });
      
      const res = JSON.parse(response.text || "{}");
      const entryMap: Record<number, string> = {};
      if (res.entries && Array.isArray(res.entries)) {
          res.entries.forEach((e: any) => {
              entryMap[e.id] = e.text;
          });
      }

      return {
        summary: res.summary || `Journey through ${location} complete.`,
        journalStory: res.journalStory || `Walking through ${location}.`,
        entries: entryMap
      };
  } catch (e) {
      console.error(e);
      return {
        summary: `Journey complete.`,
        journalStory: `A walk through ${location}.`,
        entries: {}
      };
  }
};