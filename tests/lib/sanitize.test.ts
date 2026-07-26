import { describe, it, expect } from "vitest";
import { escapeHtml, stripTags, sanitize } from "../../src/lib/sanitize";

describe("Sanitize", () => {
  it("should escape HTML entities", () => {
    expect(escapeHtml("<script>alert('xss')</script>")).toBe("&lt;script&gt;alert(&#x27;xss&#x27;)&lt;/script&gt;");
    expect(escapeHtml('"hello" & "goodbye"')).toBe("&quot;hello&quot; &amp; &quot;goodbye&quot;");
  });

  it("should strip HTML tags", () => {
    expect(stripTags("<p>Hello</p>")).toBe("Hello");
    expect(stripTags("<b>Bold</b> and <i>italic</i>")).toBe("Bold and italic");
  });

  it("should sanitize full strings", () => {
    expect(sanitize("  <script>alert(1)</script>  ")).toBe("alert(1)");
  });
});
