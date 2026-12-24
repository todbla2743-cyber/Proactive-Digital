// The hosted Lab requires the owner's ChatGPT account. This shortcut neither
// handles credentials nor connects the public site to private records.
const lab = "https://proactive-lab-3-review.todbla2743.chatgpt.site/lab31#overview";

export default function scout(request: Request): Response {
  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  });

  if (request.method !== "GET" && request.method !== "HEAD") {
    headers.set("Allow", "GET, HEAD");
    return new Response(null, { status: 405, headers });
  }

  // A fixed target drops the incoming query and replaces any URL fragment.
  headers.set("Location", lab);
  return new Response(null, { status: 302, headers });
}

export const config = { path: ["/scout", "/scout/"] };
