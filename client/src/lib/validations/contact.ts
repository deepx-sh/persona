import z from "zod";

const httpUrl = z
    .url("Invalid LinkedIn URL")
    .refine(
        (value)=> /^https?:\/\//i.test(value),
    "LinkedIn URL must start with http:// or https://"
)
    
export const contactRowSchema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    company: z.string().trim().min(1, "Company is required"),
    role: z.string().trim().min(1, "Role is required"),
    linkedinUrl:httpUrl
})

export const analyzeProfileSchema = z.object({
    rawProfileText: z.string()
        .trim()
        .min(20, "Paste at least a few sentences of profile text")
        .max(8000,"That's too long. Keep it under 8,000 characters.")
})

export type AnalyzeProfileValues = z.infer<typeof analyzeProfileSchema>;