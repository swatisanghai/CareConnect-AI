// Import Express
const express = require("express");

// Create router
const router = express.Router();


// ==================================================
// AI MEDICAL RECORD SUMMARY
// ==================================================

router.post(
    "/medical-record-summary",
    async (req, res) => {

        try {

            const response = await fetch(
                "http://localhost:11434/api/generate",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        model: "gemma3:4b",

                        prompt: req.body.prompt,

                        stream: false
                    })
                }
            );


            const data = await response.json();


            res.json({
                response: data.response
            });


        } catch (error) {

            console.error(
                "Ollama error:",
                error
            );

            res.status(500).json({
                message: "Failed to connect to Ollama"
            });

        }

    }
);


// ==================================================
// AI CLINICAL DOCUMENTATION
// ==================================================

router.post(
    "/clinical-documentation",
    async (req, res) => {

        try {

            const { note } = req.body;


            // --------------------------------------------------
            // VALIDATION
            // --------------------------------------------------

            if (!note || !note.trim()) {

                return res.status(400).json({
                    message:
                        "Clinical note is required."
                });

            }


            // --------------------------------------------------
            // AI PROMPT
            // --------------------------------------------------

            const prompt = `
Extract structured medical record information
from the doctor's clinical note below.

STRICT RULES:

- Use only information explicitly written in the note.
- Do not diagnose the patient.
- Do not infer or assume information.
- Do not add symptoms that are not mentioned.
- Do not add treatments that are not mentioned.
- Do not add medications that are not mentioned.
- If diagnosis is not explicitly stated, return "Not specified."
- If symptoms are not explicitly stated, return "Not specified."
- If treatment is not explicitly stated, return "Not specified."
- If medications are not explicitly stated, return "Not specified."
- Keep the doctor's note faithful to the original information.
- Return ONLY valid JSON.
- Do not include markdown.
- Do not include explanations outside the JSON.

Return exactly this structure:

{
    "symptoms": "",
    "diagnosis": "",
    "treatment": "",
    "medications": "",
    "notes": ""
}

Doctor's Clinical Note:

${note}
`;


            // --------------------------------------------------
            // SEND TO OLLAMA
            // --------------------------------------------------

            const response = await fetch(
                "http://localhost:11434/api/generate",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        model: "gemma3:4b",

                        prompt: prompt,

                        stream: false

                    })

                }
            );


            const data =
                await response.json();


            // --------------------------------------------------
            // GET AI RESPONSE
            // --------------------------------------------------

            const aiResponse =
                data.response;


            // --------------------------------------------------
            // CLEAN AI JSON RESPONSE
            // --------------------------------------------------

            const cleanedResponse =
                aiResponse
                    .replace(/```json/g, "")
                    .replace(/```/g, "")
                    .trim();


            // --------------------------------------------------
            // CONVERT AI JSON TO OBJECT
            // --------------------------------------------------

            const structuredData =
                JSON.parse(cleanedResponse);


            // --------------------------------------------------
            // RETURN STRUCTURED DATA
            // --------------------------------------------------

            res.json(
                structuredData
            );


        } catch (error) {

            console.error(
                "AI clinical documentation error:",
                error
            );


            res.status(500).json({

                message:
                    "Unable to generate clinical documentation."

            });

        }

    }
);


// Export router
module.exports = router;

