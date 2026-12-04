import { describe, expect, it } from "vitest";
import {
  CLASS5_SUBJECT,
  getAllowedStandards,
  getAvailableSubjects,
  normalizeIndianMobile,
  registrationInputSchema,
} from "@/lib/curriculum";

function baseValidOnlinePayload() {
  return {
    studentName: "Aarav Chatterjee",
    dateOfBirth: "2014-05-12",
    gender: "Male" as const,
    studentPhone: "9876543210",
    parentName: "Subhankar Chatterjee",
    parentPhone: "+91 98300 12345",
    email: "aarav@example.com",
    schoolName: "Santipur Municipal High School",
    board: "CBSE" as const,
    standard: "Class 6" as const,
    selectedSubjects: ["Science", "Mathematics"],
    learningMode: "online" as const,
    city: "Ranaghat",
    preferredTiming: "Evening (5:00 PM - 7:00 PM)",
    preferredDays: ["Mon - Wed - Fri"],
    previousPerformance: "91%",
    additionalMessage: "",
    parentConsent: true,
    termsAccepted: true,
  };
}

describe("Curriculum & Registration Validation", () => {
  it("supports CBSE Class 5 to Class 10 and ICSE Class 5 to Class 9 only", () => {
    expect(getAllowedStandards("CBSE")).toEqual([
      "Class 5",
      "Class 6",
      "Class 7",
      "Class 8",
      "Class 9",
      "Class 10",
    ]);
    expect(getAllowedStandards("ICSE")).toEqual([
      "Class 5",
      "Class 6",
      "Class 7",
      "Class 8",
      "Class 9",
    ]);
  });

  it("maps Class 5 to All subjects except Bengali and Classes 6-10/6-9 to Science, Mathematics, Basic Computer", () => {
    expect(getAvailableSubjects("CBSE", "Class 5")).toEqual([CLASS5_SUBJECT]);
    expect(getAvailableSubjects("ICSE", "Class 5")).toEqual([CLASS5_SUBJECT]);
    expect(getAvailableSubjects("CBSE", "Class 10")).toEqual([
      "Science",
      "Mathematics",
      "Basic Computer",
    ]);
    expect(getAvailableSubjects("ICSE", "Class 9")).toEqual([
      "Science",
      "Mathematics",
      "Basic Computer",
    ]);
    expect(getAvailableSubjects("ICSE", "Class 10")).toEqual([]);
  });

  it("accepts CBSE Class 5, CBSE Class 10, ICSE Class 5, and ICSE Class 9 registrations", () => {
    const cbse5 = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      board: "CBSE",
      standard: "Class 5",
      selectedSubjects: [CLASS5_SUBJECT],
    });
    expect(cbse5.success).toBe(true);

    const cbse10 = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      board: "CBSE",
      standard: "Class 10",
      selectedSubjects: ["Science", "Mathematics", "Basic Computer"],
    });
    expect(cbse10.success).toBe(true);

    const icse5 = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      board: "ICSE",
      standard: "Class 5",
      selectedSubjects: [CLASS5_SUBJECT],
    });
    expect(icse5.success).toBe(true);

    const icse9 = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      board: "ICSE",
      standard: "Class 9",
      selectedSubjects: ["Science"],
    });
    expect(icse9.success).toBe(true);
  });

  it("rejects invalid board + standard + subject combinations", () => {
    const icse10 = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      board: "ICSE",
      standard: "Class 10",
      selectedSubjects: ["Science"],
    });
    expect(icse10.success).toBe(false);

    const class5Science = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      board: "CBSE",
      standard: "Class 5",
      selectedSubjects: ["Science"],
    });
    expect(class5Science.success).toBe(false);

    const class6BengaliMsg = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      board: "CBSE",
      standard: "Class 6",
      selectedSubjects: [CLASS5_SUBJECT],
    });
    expect(class6BengaliMsg.success).toBe(false);
  });

  it("validates and normalizes Indian mobile numbers", () => {
    expect(normalizeIndianMobile("9876543210")).toBe("9876543210");
    expect(normalizeIndianMobile("+91 98300-12345")).toBe("9830012345");
    expect(normalizeIndianMobile("09123456789")).toBe("9123456789");
    expect(normalizeIndianMobile("5876543210")).toBeNull();
    expect(normalizeIndianMobile("12345")).toBeNull();
  });

  it("rejects empty mandatory fields and unaccepted consent", () => {
    const missingName = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      studentName: "",
    });
    expect(missingName.success).toBe(false);

    const noConsent = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      parentConsent: false,
    });
    expect(noConsent.success).toBe(false);
  });

  it("accepts offline home tuition inside Shantipur (741404) and rejects outside Shantipur", () => {
    const shantipurValid = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      learningMode: "offline",
      city: undefined,
      locality: "Babla",
      address: "12 College Para, Near Santipur Station, Shantipur",
      pinCode: "741404",
    });
    expect(shantipurValid.success).toBe(true);

    const outsidePin = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      learningMode: "offline",
      city: undefined,
      locality: "Station Road",
      address: "Ranaghat, Nadia",
      pinCode: "741201",
    });
    expect(outsidePin.success).toBe(false);

    const outsideCityKeyword = registrationInputSchema.safeParse({
      ...baseValidOnlinePayload(),
      learningMode: "offline",
      city: undefined,
      locality: "Kolkata Salt Lake",
      address: "Sector V, Kolkata",
      pinCode: "741404",
    });
    expect(outsideCityKeyword.success).toBe(false);
  });
});
