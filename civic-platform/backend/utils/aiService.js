/**
 * AI Service
 * ----------
 * categorizeImage() calls Gemini's multimodal API with the uploaded photo and asks it
 * to classify the civic issue + estimate urgency.
 */

const CATEGORIES = ['pothole', 'streetlight', 'garbage', 'water_leak', 'illegal_dumping', 'other'];

async function categorizeImage(imageUrl, description = '') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY not set - skipping AI categorization');
    return { aiCategory: null, aiConfidence: null, aiUrgency: null };
  }

  try {
    // Fetch the image and convert to base64 (Gemini needs inline image data)
    const imgRes = await fetch(imageUrl);
    const arrayBuffer = await imgRes.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = imgRes.headers.get('content-type') || 'image/jpeg';

    const prompt = `You are a civic issue classifier for a municipal complaint system.
Look at this image (and description: "${description}") and respond ONLY with valid JSON,
no markdown, no extra text, in this exact shape:
{"category": one of ${JSON.stringify(CATEGORIES)}, "confidence": number between 0 and 1, "urgency": "low"|"medium"|"high", "reason": short string}
Urgency guide: "high" = safety hazard (deep pothole, exposed wiring, sewage overflow),
"medium" = needs attention soon, "low" = cosmetic/minor.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: base64Image } },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const cleaned = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);

    return {
      aiCategory: CATEGORIES.includes(parsed.category) ? parsed.category : 'other',
      aiConfidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.5,
      aiUrgency: ['low', 'medium', 'high'].includes(parsed.urgency) ? parsed.urgency : 'medium',
    };
  } catch (err) {
    console.error('AI categorization failed:', err.message);
    return { aiCategory: null, aiConfidence: null, aiUrgency: null };
  }
}

module.exports = { categorizeImage };
