export const pixelPath = (rows: string[], chars: string) =>
  rows
    .flatMap((row, y) =>
      Array.from(row, (cell, x) =>
        chars.includes(cell) ? `M${x} ${y}h1v1h-1z` : "",
      ),
    )
    .join("");
