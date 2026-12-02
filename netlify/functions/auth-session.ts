import { verifyBearerToken } from "../../shared/firebaseAdmin";

export default async (req: Request): Promise<Response> => {
  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const decoded = await verifyBearerToken(req.headers.get("authorization"));
  if (!decoded) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(
    JSON.stringify({
      uid: decoded.uid,
      email: decoded.email || "",
      displayName: decoded.name || "",
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
};
