import { describe, it, expect } from "vitest";
import { z } from "zod";

const Services = ["UI/UX", "Branding", "Web Dev", "Mobile App"] as const;
const schema = z.object({
  fullName: z.string().min(2).max(80).regex(/^[A-Za-z\s'’-]+$/u),
  email: z.string().email(),
  companyName: z.string().min(2).max(100),
  services: z.array(z.enum(Services)).min(1),
  budgetUsd: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? undefined : Number(v)),
    z.number().int().min(100).max(1_000_000).optional()
  ),
  projectStartDate: z.coerce.date().refine((d) => {
    const today = new Date(); today.setHours(0,0,0,0);
    return d >= today;
  }),
  acceptTerms: z.literal(true),
});

describe("schema", () => {
  it("accepts a valid payload", () => {
    const parsed = schema.parse({
      fullName: "Ada Lovelace",
      email: "ada@example.com",
      companyName: "Analytical Engines Ltd",
      services: ["UI/UX", "Web Dev"],
      budgetUsd: 50000,
      projectStartDate: new Date(),
      acceptTerms: true,
    });
    expect(parsed.fullName).toBe("Ada Lovelace");
  });

  it("rejects when services empty", () => {
    const res = schema.safeParse({
      fullName: "A A",
      email: "a@a.com",
      companyName: "Co",
      services: [],
      projectStartDate: new Date(),
      acceptTerms: true,
    });
    expect(res.success).toBe(false);
  });
});
