import { describe, expect, it } from "vitest";
import { detectVariables } from "../variables";

describe("detectVariables", () => {
  it("finds templated placeholders", () => {
    const vars = detectVariables("Hello {{name}} from {{place}}");
    expect(vars).toContain("name");
    expect(vars).toContain("place");
  });
});
