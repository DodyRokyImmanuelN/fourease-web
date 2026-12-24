// @vitest-environment node
import { describe, expect, it } from "vitest";
import { toPlainDoc } from "./doc";

describe("toPlainDoc", () => {
  it("mengubah atribut tanpa prototype menjadi objek biasa", () => {
    const bare = (value: object) =>
      Object.assign(Object.create(null) as object, value);
    const doc = toPlainDoc({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "tautan",
              marks: [{ type: "link", attrs: bare({ href: "https://a.b/" }) }],
            },
          ],
        },
        { type: "image", attrs: bare({ src: "/media/x.webp", alt: "x" }) },
      ],
    });
    const [paragraph, image] = doc.content as unknown as [
      { content: [{ marks: [{ attrs: object }] }] },
      { attrs: object },
    ];
    const link = paragraph.content[0].marks[0].attrs;
    expect(link).toEqual({ href: "https://a.b/" });
    expect(Object.getPrototypeOf(link)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(image.attrs)).toBe(Object.prototype);
  });
});
