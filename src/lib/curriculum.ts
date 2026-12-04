import { z } from "zod";

export const BOARDS = ["CBSE", "ICSE"] as const;
export type Board = (typeof BOARDS)[number];

export const CBSE_STANDARDS = [
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
] as const;

export const ICSE_STANDARDS = [
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
] as const;

export const ALL_STANDARDS = [
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
] as const;
export type Standard = (typeof ALL_STANDARDS)[number];

export const GENDERS = [
  "Male",
  "Female",
  "Other",
  "Prefer not to say",
] as const;
export type Gender = (typeof GENDERS)[number];

export const LEARNING_MODES = ["online", "offline"] as const;
export type LearningMode = (typeof LEARNING_MODES)[number];

export const CLASS5_SUBJECT = "All subjects except Bengali";
export const UPPER_CLASS_SUBJECTS = [
  "Science",
  "Mathematics",
  "Basic Computer",
] as const;

export const PREFERRED_TIMINGS = [
  "Morning (7:00 AM - 9:00 AM)",
  "Morning (9:00 AM - 11:00 AM)",
  "Afternoon (3:00 PM - 5:00 PM)",
  "Evening (5:00 PM - 7:00 PM)",
  "Evening (7:00 PM - 9:00 PM)",
] as const;

export const PREFERRED_DAYS_OPTIONS = [
  "Mon - Wed - Fri",
  "Tue - Thu - Sat",
  "Saturday & Sunday",
  "All Weekdays (Mon - Fri)",
  "Flexible / Discuss with Sir",
] as const;

export const ONLINE_COURSE_FEE_PAISE = 49900; // ₹499.00 one-time per academic session
export const ONLINE_CLASSES_PER_WEEK = "5 days per week";
export const ONLINE_VALIDITY = "One complete academic session";
export const ONLINE_SERVICE_REGION = "Nadia District, West Bengal";
export const UNIVERSAL_ONLINE_COUPON = "VT05";

export const OFFLINE_SERVICE_REGION = "Shantipur, West Bengal";
export const OFFLINE_CLASSES_PER_WEEK = "3 classes per week";
export const OFFLINE_INDICATIVE_FEE_DISPLAY = "Indicative ₹1,500/month (Negotiable)";

// Shantipur (Santipur) primary PIN code in Nadia, West Bengal
export const SHANTIPUR_PIN_CODES = new Set(["741404"]);

const OUTSIDE_SHANTIPUR_KEYWORDS = [
  "kolkata",
  "howrah",
  "ranaghat",
  "krishnanagar",
  "krishnagar",
  "kalyani",
  "chakdaha",
  "nabadwip",
  "kalna",
  "siliguri",
  "durgapur",
  "asansol",
  "barasat",
  "barrackpore",
  "hooghly",
  "burdwan",
  "bardhaman",
  "malda",
  "murshidabad",
  "katwa",
  "tehata",
  "karimpur",
  "gayeshpur",
  "badkulla",
  "birnagar",
  "taherpur",
  "coopers camp",
  "delhi",
  "mumbai",
  "bengaluru",
  "bangalore",
  "hyderabad",
  "chennai",
  "pune",
];

export function getAllowedStandards(board: Board): readonly Standard[] {
  return board === "CBSE" ? CBSE_STANDARDS : ICSE_STANDARDS;
}

export function isValidBoardStandard(board: Board, standard: Standard): boolean {
  return getAllowedStandards(board).includes(standard);
}

export function getAvailableSubjects(
  board: Board,
  standard: Standard
): readonly string[] {
  if (!isValidBoardStandard(board, standard)) {
    return [];
  }
  if (standard === "Class 5") {
    return [CLASS5_SUBJECT];
  }
  return UPPER_CLASS_SUBJECTS;
}

export function validateSubjectsForClass(
  board: Board,
  standard: Standard,
  subjects: string[]
): { valid: boolean; reason?: string } {
  if (!isValidBoardStandard(board, standard)) {
    return {
      valid: false,
      reason: `${standard} is not available for ${board} board.`,
    };
  }
  const allowed = new Set(getAvailableSubjects(board, standard));
  if (subjects.length === 0) {
    return { valid: false, reason: "Please select at least one subject." };
  }
  for (const subj of subjects) {
    if (!allowed.has(subj)) {
      return {
        valid: false,
        reason: `Subject "${subj}" is not available for ${board} ${standard}.`,
      };
    }
  }
  return { valid: true };
}

/**
 * Normalizes and validates an Indian mobile number.
 * Accepts 10 digits starting with 6-9, optionally prefixed with +91 or 0 and spaces/hyphens.
 * Returns normalized 10-digit string or null if invalid.
 */
export function normalizeIndianMobile(raw: string): string | null {
  const cleaned = raw.replace(/[\s\-()]/g, "");
  let digits = cleaned;
  if (digits.startsWith("+91")) {
    digits = digits.slice(3);
  } else if (digits.startsWith("91") && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.slice(1);
  }
  if (/^[6-9]\d{9}$/.test(digits)) {
    return digits;
  }
  return null;
}

export function validateOfflineShantipurLocation(input: {
  locality: string;
  address: string;
  pinCode: string;
}): { valid: boolean; reason?: string } {
  const pin = input.pinCode.trim();
  if (!/^[1-9]\d{5}$/.test(pin)) {
    return {
      valid: false,
      reason: "Please enter a valid 6-digit Indian PIN code.",
    };
  }
  if (!SHANTIPUR_PIN_CODES.has(pin)) {
    return {
      valid: false,
      reason:
        "Offline home tuition is available within Shantipur, West Bengal only (PIN 741404 / Shantipur area).",
    };
  }

  const combined = `${input.locality} ${input.address}`.toLowerCase();
  for (const outsideCity of OUTSIDE_SHANTIPUR_KEYWORDS) {
    if (combined.includes(outsideCity)) {
      return {
        valid: false,
        reason:
          "Offline home tuition is restricted to Shantipur, West Bengal only. Locations outside Shantipur cannot be accepted.",
      };
    }
  }

  return { valid: true };
}

export const registrationInputSchema = z
  .object({
    studentName: z
      .string()
      .trim()
      .min(2, "Student full name is required (min 2 characters).")
      .max(120, "Student name is too long."),
    dateOfBirth: z
      .string()
      .trim()
      .optional()
      .transform((val) => (val === "" ? undefined : val)),
    gender: z.enum(GENDERS, {
      error: "Please select a gender option.",
    }),
    studentPhone: z
      .string()
      .trim()
      .min(1, "Student mobile number is required."),
    parentName: z
      .string()
      .trim()
      .min(2, "Parent / Guardian name is required.")
      .max(120, "Parent name is too long."),
    parentPhone: z
      .string()
      .trim()
      .min(1, "Parent / Guardian mobile number is required."),
    email: z
      .string()
      .trim()
      .optional()
      .transform((val) => (val === "" ? undefined : val))
      .refine(
        (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        "Please enter a valid email address."
      ),
    schoolName: z
      .string()
      .trim()
      .min(2, "School name is required.")
      .max(180, "School name is too long."),
    board: z.enum(BOARDS, {
      error: "Please select CBSE or ICSE.",
    }),
    standard: z.enum(ALL_STANDARDS, {
      error: "Please select a valid standard/class.",
    }),
    selectedSubjects: z
      .array(z.string().trim())
      .min(1, "Please select at least one subject."),
    learningMode: z.enum(LEARNING_MODES, {
      error: "Please choose Online or Offline mode.",
    }),
    city: z.string().trim().max(100).optional(),
    locality: z.string().trim().max(140).optional(),
    address: z.string().trim().max(300).optional(),
    pinCode: z.string().trim().max(10).optional(),
    preferredTiming: z
      .string()
      .trim()
      .min(2, "Please select a preferred class timing.")
      .max(100),
    preferredDays: z
      .array(z.string().trim())
      .min(1, "Please choose at least one preferred day schedule."),
    previousPerformance: z
      .string()
      .trim()
      .max(300)
      .optional()
      .transform((val) => (val === "" ? undefined : val)),
    additionalMessage: z
      .string()
      .trim()
      .max(600)
      .optional()
      .transform((val) => (val === "" ? undefined : val)),
    parentConsent: z
      .boolean()
      .refine((v) => v === true, "Parent / Guardian consent is required."),
    termsAccepted: z
      .boolean()
      .refine(
        (v) => v === true,
        "You must accept the Terms and Privacy Policy."
      ),
    turnstileToken: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // 1. Validate Indian mobile numbers
    if (!normalizeIndianMobile(data.studentPhone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["studentPhone"],
        message: "Enter a valid 10-digit Indian mobile number (starting with 6-9).",
      });
    }
    if (!normalizeIndianMobile(data.parentPhone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["parentPhone"],
        message: "Enter a valid 10-digit Indian mobile number (starting with 6-9).",
      });
    }

    // 2. Validate DOB if provided
    if (data.dateOfBirth) {
      const dob = new Date(data.dateOfBirth);
      const now = new Date();
      if (Number.isNaN(dob.getTime()) || dob > now || dob.getFullYear() < 1995) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["dateOfBirth"],
          message: "Please enter a valid date of birth.",
        });
      }
    }

    // 3. Validate board + standard + subjects
    const subjCheck = validateSubjectsForClass(
      data.board,
      data.standard,
      data.selectedSubjects
    );
    if (!subjCheck.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["selectedSubjects"],
        message: subjCheck.reason || "Invalid board, class, or subject selection.",
      });
    }

    // 4. Validate learning mode specific location fields
    if (data.learningMode === "online") {
      if (!data.city || data.city.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["city"],
          message: "Please enter your city/town in Nadia District, West Bengal.",
        });
      }
    } else {
      if (!data.locality || data.locality.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["locality"],
          message: "Please enter your Shantipur locality.",
        });
      }
      if (!data.address || data.address.trim().length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["address"],
          message: "Please enter your full address in Shantipur.",
        });
      }
      if (!data.pinCode) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["pinCode"],
          message: "PIN code is required for Shantipur home tuition.",
        });
      } else {
        const locCheck = validateOfflineShantipurLocation({
          locality: data.locality || "",
          address: data.address || "",
          pinCode: data.pinCode,
        });
        if (!locCheck.valid) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["pinCode"],
            message:
              locCheck.reason ||
              "Offline home tuition is available within Shantipur, West Bengal only.",
          });
        }
      }
    }
  });

export type RegistrationInput = z.infer<typeof registrationInputSchema>;
