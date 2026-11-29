import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

const storage = multer.memoryStorage()

export const csvUpload = multer({
    storage,
    limits: {
        fileSize:5*1014*1024
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
            cb(null, true);
        } else {
            cb(new ApiError(400,"Only CSV files are allowed"));
        }
    }
})