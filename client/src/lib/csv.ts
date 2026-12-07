import Papa from "papaparse"
import { contactRowSchema } from "./validations/contact"
import type { ContactRow, RowIssue } from "@/types/contact"


export const CSV_MAX_BYTES = 5 * 1024 * 1024;

const COLUMN_LABELS = {
    name: "Name",
    company: "Company",
    role: "Role",
    linkedinUrl: "LinkedIn URL"
} as const;

type ColumnKey = keyof typeof COLUMN_LABELS;
const COLUMN_KEYS = Object.keys(COLUMN_LABELS) as ColumnKey[];

const HEADER_ALIASES :Record<string, ColumnKey>= {
    name: "name",
    company: "company",
    role: "role",
    linkedinurl:"linkedinUrl"
}

const normalizeHeader = (header: string) =>
    header.trim().toLowerCase().replace(/[^a-z0-9]/g, "");

export interface ParsedCsv{
    fileName: string;
    totalRows: number;
    validRows: ContactRow[];
    invalidRows: RowIssue[];
    missingColumns:string[]
}

export function parseContactsCsv(file: File): Promise<ParsedCsv>{
    return new Promise((resolve, reject) => {
        Papa.parse<Record<string, string>>(file, {
            header: true,
            skipEmptyLines: "greedy",
            transformHeader: (header) => HEADER_ALIASES[normalizeHeader(header)] ?? header,
            error: (error) => reject(error),
            complete: ({ data, meta }) => {
                const fields = meta.fields ?? [];
                const missingColumns = COLUMN_KEYS.filter((key) => !fields.includes(key)).map(
                    (key) => COLUMN_LABELS[key]
                )

                if (missingColumns.length > 0) {
                    resolve({
                        fileName: file.name,
                        totalRows: data.length,
                        validRows: [],
                        invalidRows: [],
                        missingColumns,
                    })
                    return
                }

                const validRows: ContactRow[] = [];
                const invalidRows: RowIssue[] = [];

                data.forEach((raw, index) => {
                    const result = contactRowSchema.safeParse({
                        name: raw.name ?? "",
                        company: raw.company ?? "",
                        role: raw.role ?? "",
                        linkedinUrl:raw.linkedinUrl ?? ""
                    })

                    if (result.success) {
                        validRows.push(result.data);
                        return;
                    }

                    const firstPerField = new Map<string, string>()
                    for (const issue of result.error.issues) {
                        const field = String(issue.path[0]);
                        if(!firstPerField.has(field)) firstPerField.set(field,issue.message)
                    }
                    
                    invalidRows.push({row:index+2,issues:[...firstPerField.values()]})
                })

                resolve({
                    fileName: file.name,
                    totalRows: data.length,
                    validRows,
                    invalidRows,
                    missingColumns:[]
                })
            }
        })
    })
}

export function buildUploadFile(rows: ContactRow[], originalName: string): File{
    const csv = Papa.unparse(
        rows.map((row) => ({
            Name: row.name,
            Company: row.company,
            Role: row.role,
            "LinkedIn URL":row.linkedinUrl
        }))
    )
    const baseName = originalName.replace(/\.csv$/i, "");
    return new File([csv],`${baseName}-cleaned.csv`,{type:"text/csv"})
}

