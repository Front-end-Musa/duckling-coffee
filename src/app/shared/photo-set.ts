import { Pipe, PipeTransform } from "@angular/core";

// Only generated assets have variants. New catalogue URLs fall back to img.src.
import { widths } from "../menu/menu-config";
@Pipe({ name: "photoSet" })
export class PhotoSet implements PipeTransform {
  transform(src: string, format: "avif" | "webp"): string | null {
    const sizes = widths.get(src);
    if (!sizes) return null;
    return sizes
      .map((width) => {
        const original = format === "webp" && width === sizes.at(-1);
        const url = original
          ? src
          : `responsive/${src.slice(0, -5)}-${width}.${format}`;
        return `${url} ${width}w`;
      })
      .join(", ");
  }
}
