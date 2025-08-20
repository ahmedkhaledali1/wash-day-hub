
export const generateOrderUrl = (qrCodeToken: string): string => {
  const baseUrl = window.location.origin;
  return `${baseUrl}/qr/${qrCodeToken}`;
};

export const shortenUrl = (url: string, maxLength: number = 30): string => {
  if (url.length <= maxLength) return url;
  return `${url.substring(0, maxLength - 3)}...`;
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
};
