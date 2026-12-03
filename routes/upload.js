
import "dotenv/config";
import express from "express";
import multer from "multer";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
pdfjs.GlobalWorkerOptions.workerSrc =
    import.meta.resolve("pdfjs-dist/legacy/build/pdf.worker.mjs");

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});

router.post("/pdf", upload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                error: "Please upload a PDF file."
            });
        }

        if (req.file.mimetype !== "application/pdf") {
            return res.status(400).json({
                error: "Only PDF files are allowed."
            });
        }

        const data = new Uint8Array(req.file.buffer);

        const pdf = await pdfjs.getDocument({
            data,
            useSystemFonts: true
        }).promise;

        let extractedText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();

            const pageText = content.items
                .filter(item => "str" in item)
                .map(item => item.str)
                .join(" ");

            extractedText += pageText + "\n";
        }

        if (!extractedText.trim()) {
            return res.status(400).json({
                error: "No readable text found in this PDF."
            });
        }

        if (extractedText.length > 100000) {
            return res.status(400).json({
                error: "PDF is too large. Please use shorter notes."
            });
        }

        res.json({
            message: "PDF text extracted successfully!",
            fileName: req.file.originalname,
            totalPages: pdf.numPages,
            extractedText
        });

    } catch (error) {
        console.error("PDF extraction error:", error);

        res.status(500).json({
            error: "Unable to extract PDF text."
        });
    }
});

export default router;

