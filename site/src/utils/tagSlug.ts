// Percent signs in tag names ("1% Low") break Astro's static path encoding,
// so route params use a slug and the display name is recovered from the posts.
export function tagSlug(tag: string): string {
	return tag.replace(/%/g, "pct").replace(/\s+/g, "-");
}
