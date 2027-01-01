import z from "zod"

const httpUrl = z
    .url("Invalid LinkedIn URL")
    .refine(
        (value)=> /^https?:\/\//i.test(value),
    "LinkedIn URL must start with http:// or https://"
    )
export const contactRowSchema = z.object({
    Name: z.string().trim().min(1, "Name is required"),
    Company: z.string().trim().min(1, "Company is required"),
    Role: z.string().trim().min(1, "Role is required"),
    "LinkedIn URL":httpUrl
})

export const contactUpdateSchema = z.object({
    name: z.string().trim().min(1, "Name is required").optional(),
    company: z.string().trim().min(1, "Company is required").optional(),
    role: z.string().min(1, "Role is required").optional(),
    linkedinUrl: httpUrl.optional()
})

export const analyzeProfileSchema = z.object({
    rawProfileText:z.string().trim().min(20,"Please provide at least a few sentences of profile text").max(8000,"Profile text is too long (max 8,000 characters)")
})
