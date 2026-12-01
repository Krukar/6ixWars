const cad = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0, maximumFractionDigits: 0 });

/* ====================
    Formats an amount as whole Canadian dollars, e.g. $2,000.
==================== */
export const format_money = (amount: number): string => cad.format(amount);
