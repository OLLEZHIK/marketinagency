-- Result of the owner's email about the lead: "sent" or "failed: <code> <reason>"
ALTER TABLE leads ADD COLUMN email_status TEXT;
