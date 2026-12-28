"use client";

import { LoaderCircle } from "lucide-react";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../ui/alert-dialog";
import { Button } from "../ui/button";
import type { Contact } from "@/types/contact";

interface DeleteContactsDialogProps{
    contact: Contact | null;
    deleting: boolean;
    onConfirm: () => void;
    onClose: () => void;
}

export function DeleteContactsDialog({ contact, deleting, onConfirm, onClose }: DeleteContactsDialogProps) {
    return (
        <AlertDialog
            open={contact !== null}
            onOpenChange={(open) => {
                if(!open && !deleting) onClose()
            }}
        >
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete  {contact?.name ?? "contact"}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This permanently deletes the contact and every message and icebreaker you&amp;ve generated
                        for them. THs can&apos;t be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                    <Button type="button" variant="destructive" onClick={onConfirm} disabled={deleting}>
                        {deleting && <LoaderCircle className="animate-spin" aria-hidden />}
                        {deleting ? "Deleting...":"Delete contact"}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}