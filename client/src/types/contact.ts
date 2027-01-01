export interface Contact{
    _id:string;
    name:string;
    company:string;
    role:string;
    linkedinUrl:string;
    analyzedProfile?: {
        jobTitle?: string;
        skills?: string[];
        about?: string;
        analyzedAt?: string;
    }
    createdAt: string;
    updatedAt: string;
    rawProfileText?: string;
}

export interface Pagination{
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ContactsPage{
    contacts: Contact[];
    pagination: Pagination;
}

export interface DeleteContactResult{
    deletedMessages: number;
    deletedIcebreakers: number;
}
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