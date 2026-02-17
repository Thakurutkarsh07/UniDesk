export const detectIntent = (text) => {
  if (text.toLowerCase().includes("hostel")) return "hostel_issue";
  if (text.toLowerCase().includes("fee")) return "fee_issue";
  return "unknown";
};
