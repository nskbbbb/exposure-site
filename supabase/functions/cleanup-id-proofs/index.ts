import { createClient } from "npm:@supabase/supabase-js@2.120.0";

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const cronSecret = Deno.env.get("ID_RETENTION_CRON_SECRET");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");

  if (!cronSecret || !serviceRoleKey || !supabaseUrl) {
    console.error("Missing required function secrets");
    return new Response("Server configuration error", { status: 500 });
  }

  if (request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: due, error: queryError } = await supabase
    .from("verifications")
    .select("id, id_proof_object_path")
    .not("id_proof_object_path", "is", null)
    .not("id_proof_delete_after", "is", null)
    .lte("id_proof_delete_after", new Date().toISOString())
    .is("id_proof_deleted_at", null)
    .limit(100);

  if (queryError) {
    console.error("Could not find expired ID proofs", queryError);
    return new Response("Cleanup query failed", { status: 500 });
  }

  let deleted = 0;
  for (const record of due ?? []) {
    const path = record.id_proof_object_path;
    if (!path) continue;

    const { error: storageError } = await supabase.storage
      .from("id_proofs")
      .remove([path]);

    if (storageError) {
      console.error("Storage deletion failed for verification", record.id, storageError);
      continue;
    }

    const { error: updateError } = await supabase
      .from("verifications")
      .update({
        id_proof_object_path: null,
        id_proof_deleted_at: new Date().toISOString(),
      })
      .eq("id", record.id);

    if (updateError) {
      console.error("Could not mark ID proof as deleted", record.id, updateError);
      continue;
    }
    deleted += 1;
  }

  return Response.json({ scanned: due?.length ?? 0, deleted });
});
