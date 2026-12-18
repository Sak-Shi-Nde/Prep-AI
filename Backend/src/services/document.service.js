const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

/**
 * Extracts plain text from an in-memory file buffer (PDF or DOCX).
 * @param {Object} file - Multer file object with buffer and originalname/mimetype.
 * @returns {Promise<string>}
 */
async function extractTextFromFile(file) {
    if (!file || !file.buffer) {
        return "";
    }

    const filename = (file.originalname || "").toLowerCase();
    const isDocx = filename.endsWith(".docx") || 
                   file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    if (isDocx) {
        try {
            const result = await mammoth.extractRawText({ buffer: file.buffer });
            return (result.value || "").trim();
        } catch (docxErr) {
            console.error("DOCX extraction error:", docxErr);
            throw new Error("Failed to parse DOCX file. Please ensure it is a valid Word document.");
        }
    }

    // Default to PDF parsing
    try {
        const parsed = await (new pdfParse.PDFParse({
            data: Uint8Array.from(file.buffer)
        })).getText();
        return (parsed?.text || "").trim();
    } catch (pdfErr) {
        console.error("PDF extraction error:", pdfErr);
        throw new Error("Failed to parse PDF file. Please ensure it is a valid, readable PDF.");
    }
}

module.exports = { extractTextFromFile };
