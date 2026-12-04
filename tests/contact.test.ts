import { describe, expect, it } from "vitest";
import { CONTACT_LIMITS, validateContact } from "@/lib/contact";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  enquiry: "Full-time role",
  message: "We are hiring a DevSecOps engineer and would like to talk.",
};

describe("validateContact", () => {
  it("accepts a complete message", () => {
    expect(validateContact(valid)).toEqual({});
  });

  it("requires every field", () => {
    const errors = validateContact({ name: "", email: "", enquiry: "", message: "" });
    expect(Object.keys(errors).sort()).toEqual(["email", "enquiry", "message", "name"]);
  });

  it("treats whitespace as empty", () => {
    expect(validateContact({ ...valid, name: "   " }).name).toBeDefined();
  });

  it("rejects malformed email addresses", () => {
    for (const email of ["ada", "ada@", "ada@example", "a da@example.com"]) {
      expect(validateContact({ ...valid, email }).email, email).toBeDefined();
    }
  });

  it("enforces message length limits", () => {
    expect(validateContact({ ...valid, message: "Too short" }).message).toBeDefined();
    expect(
      validateContact({ ...valid, message: "x".repeat(CONTACT_LIMITS.message + 1) })
        .message,
    ).toBeDefined();
  });
});
