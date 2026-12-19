/**
 * Format a number as currency.
 */
export const formatCurrency = (value) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "₹0.00";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Format a date for display.
 */
export const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/**
 * Capitalize the first letter of a string.
 */
export const capitalize = (value) => {
  if (typeof value !== "string" || !value) {
    return "";
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
};

/**
 * Calculate the percentage change between two values.
 */
export const calculatePercentageChange = (current, previous) => {
  const currentValue = Number(current) || 0;
  const previousValue = Number(previous) || 0;

  if (previousValue === 0) {
    return currentValue === 0 ? 0 : null;
  }

  return Number(
    (((currentValue - previousValue) / Math.abs(previousValue)) * 100).toFixed(2)
  );
};

/**
 * Calculate the total of a list of numeric values.
 */
export const calculateTotal = (values = []) => {
  return values.reduce((total, value) => {
    const number = Number(value);
    return total + (Number.isFinite(number) ? number : 0);
  }, 0);
};