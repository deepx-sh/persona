export interface ContactRow{
    name: string;
    company: string;
    role: string;
    linkedinUrl: string;
}

export interface RowIssue{
    row: number;
    issues: string[];
}

export interface ImportResult{
    insertedCount: number;
    duplicateCount: number;
    skippedCount: number;
    errors: RowIssue[];
}