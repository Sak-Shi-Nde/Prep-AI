const multer = require("multer");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        const name = (file.originalname || "").toLowerCase();
        if (
            name.endsWith(".pdf") ||
            name.endsWith(".docx") ||
            file.mimetype === "application/pdf" ||
            file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {
            cb(null, true);
        } else {
            cb(new Error("Only PDF and DOCX files are supported."), false);
        }
    }
});

module.exports = upload;
