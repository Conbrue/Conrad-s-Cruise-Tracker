export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      if (!env.CRUISE_API_KEY) {
        return Response.json(
          { error: "Cruise API key not configured" },
          { status: 500 }
        );
      }

      const endpoints = {
        "/api/status": "/status",
        "/api/ships": "/ships",
        "/api/lines": "/lines",
        "/api/ports": "/ports",
        "/api/regions": "/regions",
        "/api/sailings": "/sailings"
      };

      const endpoint = endpoints[url.pathname];

      if (!endpoint) {
        return Response.json(
          { error: "API endpoint not found" },
          { status: 404 }
        );
      }

      const target = new URL(
        "https://cruise-itinerary.com/v1" + endpoint
      );

      const allowedParams = {
        "/ships": ["page", "per_page", "q", "region"],
        "/lines": ["page", "per_page"],
        "/ports": ["page", "per_page", "q", "region", "has_calls", "kind", "destination"],
        "/sailings": [
          "page", "per_page", "ship", "line", "port", "embark_port",
          "region", "cruise_type", "from", "to", "min_nights",
          "max_nights", "max_estimated_days", "cabin", "max_fare", "sort"
        ]
      };

      for (const key of allowedParams[endpoint] || []) {
        if (url.searchParams.has(key)) {
          target.searchParams.set(key, url.searchParams.get(key));
        }
      }

      if (endpoint === "/sailings" && !target.searchParams.has("cruise_type")) {
        target.searchParams.set("cruise_type", "ocean");
      }

      try {
        const response = await fetch(target, {
          headers: {
            Authorization: `Bearer ${env.CRUISE_API_KEY}`
          }
        });

        return new Response(response.body, {
          status: response.status,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store"
          }
        });
      } catch {
        return Response.json(
          { error: "Cruise data provider unavailable" },
          { status: 502 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
