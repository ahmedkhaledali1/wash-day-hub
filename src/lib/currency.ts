
/**
 * Format currency amount to JOD with consistent formatting
 * @param amount - The amount to format
 * @param showSymbol - Whether to show the JOD symbol (default: true)
 * @returns Formatted currency string
 */
export const formatCurrency = (amount: number, showSymbol: boolean = true): string => {
  const formattedAmount = amount.toFixed(2);
  return showSymbol ? `JOD ${formattedAmount}` : formattedAmount;
};

/**
 * Format currency for display in tables and compact spaces
 * @param amount - The amount to format
 * @returns Formatted currency string without decimals if whole number
 */
export const formatCompactCurrency = (amount: number): string => {
  const isWholeNumber = amount % 1 === 0;
  const formattedAmount = isWholeNumber ? amount.toString() : amount.toFixed(2);
  return `JOD ${formattedAmount}`;
};
