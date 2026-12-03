/* Prompt for an AI-generated CELESTIA product photo of a game top-up. No logos or characters, so artwork stays brand-safe. */
export function productPhotoPrompt(game: { name: string; currency: string; tagline: string }): string {
  return [
    `Clean, premium studio product photograph for the CELESTIA game top-up store: a digital gift card for "${game.name}" (${game.currency}).`,
    `Mood: ${game.tagline}.`,
    "A softly glowing card standing on a cream satin surface, surrounded by small glowing gem crystals and a few rose petals that hint at the game's theme.",
    "CELESTIA palette: blush rose, deep wine red, warm cream and soft gold highlights; dreamy, elegant, feminine, gentle bokeh, soft diffused light.",
    "Portrait composition, centered subject with breathing room. No text, no letters, no logos, no trademarked characters, no watermarks.",
  ].join(" ");
}
