import type { Request, Response } from "express";
import { parse } from "csv-parse/sync"
import { Contact } from "../models/contact.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { contactRowSchema, contactUpdateSchema } from "../validations/contact.validation.js";
import { Message } from "../models/message.model.js";
import { Icebreaker } from "../models/icebreaker.model.js";
import { normalizeLinkedinUrl } from "../utils/normalizeLinkedinUrl.js";
import type { IContact,IContactInsert } from "../types/contact.types.js";
import z from "zod";

export const uploadContactsCSV=asyncHandler(async(req:Request,res:Response)=>{
    const userId = (req as any).user.id
    
    if (!req.file) {
        throw new ApiError(400,"No CSV file uploaded")
    }

    let records: Record<string, string>[];

    try {
        records = parse(req.file.buffer, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
            bom:true
        })
    } catch (err) {
        throw new ApiError(400,"Failed to parse CSV file")
    }

    const validRows: IContactInsert[] = []
    const errors: { row: number; issues: string[] }[] = [];

    records.forEach((row, index) => {
        const result = contactRowSchema.safeParse(row)
        if (result.success) {
            validRows.push({
                user: userId,
                name: result.data.Name,
                company: result.data.Company,
                role: result.data.Role,
                linkedinUrl:normalizeLinkedinUrl(result.data["LinkedIn URL"])
            })
        } else {
            errors.push({
                row: index + 2,
                issues: result.error.issues.map((e)=>e.message)
            })
        }
    })

    if (validRows.length === 0) {
        throw new ApiError(400,"No valid rows found in CSV",errors)
    }

    const seen = new Set<string>()
    const uniqueRows = validRows.filter((row) => {
        if (seen.has(row.linkedinUrl)) return false;
        seen.add(row.linkedinUrl)
        return true;
    })

    const existing = await Contact.find({
        user: userId,
        linkedinUrl:{$in:uniqueRows.map((row)=>row.linkedinUrl)}
    })
        .select("linkedinUrl")
        .lean()
    
    const existingUrls = new Set(existing.map((contact) => contact.linkedinUrl))
    const freshRows = uniqueRows.filter((row) => !existingUrls.has(row.linkedinUrl))
    
    let insertedCount = 0;

    if (freshRows.length > 0) {
        try {
            const inserted = await Contact.insertMany(freshRows, { ordered: false })
            insertedCount=inserted.length

        } catch (error:any) {
            if (error?.code === 11000 || error?.name === "MongoBulkWriteError") {
                insertedCount = error.insertedCount ?? error.result?.insertedCount ?? 0;
            } else {
                throw error;
            }
        }
    }
    
    const duplicateCount=validRows.length-insertedCount
    res.status(insertedCount>0 ? 201:200).json(new ApiResponse(insertedCount>0 ? 201:200,{insertedCount,duplicateCount,skippedCount:errors.length,errors},"CSV processed"))
})

export const getContacts = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const page = Math.max(parseInt(req.query.page as string) || 1,1);
    const limit = Math.max(Math.min(parseInt(req.query.limit as string) || 20,1),100);
    const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";

    const filter: Record<string,unknown> = { user: userId };
    if (search) {
        const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        filter.$or=[{name:regex},{company:regex},{role:regex}]
    }

    const [contacts, total] = await Promise.all(
        [Contact.find(filter)
            .select("-rawProfileText - __v")
            .sort({ createdAt: -1,_id:-1 })
            .skip((page - 1) * limit)
            .limit(limit),Contact.countDocuments(filter)]
    )

    res.status(200).json(new ApiResponse(200, { contacts, pagination: { page, limit, total, totalPags: Math.ceil(total / limit) } }))
})

export const getContactById = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const contact = await Contact.findOne({_id:req.params.id as string,user:userId})
    
    if (!contact) {
        throw new ApiError(404,"Contact not found")
    }

    res.status(200).json(new ApiResponse(200,contact))
})


export const updateContact = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const result = contactUpdateSchema.safeParse(req.body)
    
    
    if (!result.success) {
        throw new ApiError(400,"Validation failed",z.flattenError(result.error).fieldErrors as any)
    }

    const update = { ...result.data };
    if (update.linkedinUrl) {
        update.linkedinUrl =normalizeLinkedinUrl(update.linkedinUrl)
    }

    let contact: IContact|null;
    try {
        contact = await Contact.findOneAndUpdate(
        { _id: req.params.id as string , user: userId },
        { $set: update },
        {new:true}
    )
    } catch (error:any) {
        if (error?.code === 11000) {
            throw new ApiError(409,"You already have a contact with this LinkedIn URL")
        }
        throw error;
    }
    

    if (!contact) {
        throw new ApiError(404,"Contact not found")
    }

    res.status(200).json(new ApiResponse(200,contact,"Contact updated"))
})

export const deleteContact = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const contact = await Contact.findOneAndDelete({ _id: req.params.id as string, user: userId })
    
    if (!contact) {
        throw new ApiError(404,"Contact not found")
    }

    const [messages,icebreakers] = await Promise.all([
        Message.deleteMany({ contact: contact._id, user: userId }),
        Icebreaker.deleteMany({contact:contact._id,user:userId})
    ])
    res.status(200).json(new ApiResponse(200, {
        deletedMessages: messages.deletedCount,
        deletedIcebreakers:icebreakers.deletedCount
    },"Contact deleted"))
})