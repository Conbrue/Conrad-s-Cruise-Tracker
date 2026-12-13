export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // API routes
    if (url.pathname.startsWith("/api/")) {
      return new Response(
        JSON.stringify({
          status: "online",
          message: "Cruise Tracker API is running"
        }),
        {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    }

    // Serve the existing website
    return env.ASSETS.fetch(request);
  }
};
