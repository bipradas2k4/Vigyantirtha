export function formatInrFromPaise(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function calculatePercentageDiscountPaise(
  baseFeePaise: number,
  discountPercent: number
): {
  originalFeePaise: number;
  discountPaise: number;
  finalAmountPaise: number;
} {
  if (!Number.isInteger(baseFeePaise) || baseFeePaise <= 0) {
    throw new Error("Base fee must be a positive integer in paise.");
  }
  if (
    !Number.isInteger(discountPercent) ||
    discountPercent < 0 ||
    discountPercent > 100
  ) {
    throw new Error("Discount percentage must be an integer between 0 and 100.");
  }

  const discountPaise = Math.floor((baseFeePaise * discountPercent) / 100);
  const finalAmountPaise = baseFeePaise - discountPaise;

  return {
    originalFeePaise: baseFeePaise,
    discountPaise,
    finalAmountPaise,
  };
}
