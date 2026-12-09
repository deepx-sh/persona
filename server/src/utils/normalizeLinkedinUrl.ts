export const normalizeLinkedinUrl = (value: string): string => {
    if (typeof value !== "string") return value;

    const trimmed = value.trim()
    
    try {
        const url = new URL(trimmed)
        
        if (!/^https?:$/.test(url.protocol)) return trimmed;

        const host = url.hostname
            .toLowerCase()
            .replace(/^(?:www|m|[a-z]{2})\.linkedin\.com$/, "linkedin.com")
            .replace("/^www\./", "");
        
        const path = url.pathname.replace(/\/+$/, "").toLowerCase()
        
        return `https://${host}${path}`
    } catch  {
        return trimmed;
    }
}