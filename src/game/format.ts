const cad = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0, maximumFractionDigits: 0 });
const long_date = new Intl.DateTimeFormat('en-CA', { dateStyle: 'medium' });

/* ====================
    Formats an ISO date string as a readable date, e.g. Dec 4, 2026.
==================== */
export const format_date = (iso: string): string => long_date.format(new Date(iso));

/* ====================
    Formats an amount as whole Canadian dollars, e.g. $2,000.
==================== */
export const format_money = (amount: number): string => cad.format(amount);
