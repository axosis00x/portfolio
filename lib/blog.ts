const WORDS_PER_MINUTE = 200;

export const readingMinutes = (html: string) => {
  const words = html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
};

export const postDate = (date: string) => new Date(`${date} UTC`);
