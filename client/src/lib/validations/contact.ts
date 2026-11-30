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
    "LinkedIn URL":httpUrl
})