import type { Document,Types } from "mongoose";
export interface IAnalyzedProfile{
    jobTitle?: string;
    skills?: string[];
    about?: string;
    analyzedAt?: Date;
}

export interface IContact extends Document{
    user: Types.ObjectId;
    name: string;
    company: string;
    role: string;
    linkedinUrl: string;
    rawProfileText:string,
    analyzedProfile?: IAnalyzedProfile;
    createdAt: Date;
    updatedAt: Date;
}

export interface IContactInsert{
    user: string;
    name: string;
    company: string;
    role: string;
    linkedinUrl: string;
}