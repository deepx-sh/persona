import dotenv from "dotenv"
import mongoose, { Types } from "mongoose"
import { normalizeLinkedinUrl } from "../utils/normalizeLinkedinUrl.js"

dotenv.config()

const APPLY = process.argv.includes("--apply")

async function run() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is not defined in .env")
    
    await mongoose.connect(uri)

    const db = mongoose.connection.db;
    const contacts = db?.collection("contacts")
    const messages = db?.collection("messages")
    const icebreakers = db?.collection("icebreakers")
    
    const keepers = new Map<string, Types.ObjectId>();
    const merges: { from: Types.ObjectId; to: Types.ObjectId }[] = []
    const renames: { _id: Types.ObjectId; linkedinUrl: string }[] = []
    
    const total = await contacts?.countDocuments()
    const cursor = contacts
        ?.find({}, { projection: { user: 1, linkedinUrl: 1 } })
        .sort({ createdAt: 1, _id: 1 });
    if (!cursor) {
        throw new Error("Cursor not found")
    }
    for await (const doc of cursor) {
        const normalized = normalizeLinkedinUrl(String(doc.linkedinUrl ?? ""))
        const key = `${doc.user}${normalized}`
        const keeper = keepers.get(key)
        
        if (keeper) {
            merges.push({ from: doc._id as Types.ObjectId, to: keeper })
            continue
        }

        keepers.set(key, doc._id as Types.ObjectId)
        
        if (normalized !== doc.linkedinUrl) {
            renames.push({_id:doc._id as Types.ObjectId,linkedinUrl:normalized})
        }
    }

    console.log(`Contacts scanned: ${total}`)
    console.log(`Duplicates contacts to merge/remove: ${merges.length}`);
    console.log(`LinkedIn URLs to normalize: ${renames.length}`);
    
    if (!APPLY) {
        console.log("\nDry run only, nothing was changed. Re-run with --apply to make these changes.");
        return
        
    }

    for (const { from, to } of merges) {
        await messages?.updateMany({ contact: from }, { $set: { contact: to } })
        await icebreakers?.updateMany({contact:from},{$set:{contact:to}})
    }

    if (merges.length > 0) {
        await contacts?.deleteMany({_id:{$in:merges.map((m)=>m.from)}})
    }

    if (renames.length > 0) {
        await contacts?.bulkWrite(
            renames.map(({ _id, linkedinUrl }) => ({
                updateOne:{filter:{_id},update:{$set:{linkedinUrl}}}
            }))
        )
    }
    console.log("\nDone. Changes applied");
    
    
}

run().catch((error) => {
    console.error("Cleanup failed",error);
    process.exitCode = 1;
}).finally(()=>mongoose.disconnect())