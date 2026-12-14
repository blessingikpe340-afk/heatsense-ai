import { describe, expect, it, vi } from "vitest";
import { AuthSessionMissingError } from "@supabase/supabase-js";
import { Route } from "@/routes/_authenticated/route";
import { supabase } from "@/integrations/supabase/client";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getUser: vi.fn() } } }));
describe("verified access", () => {
  it("rejects a signed-out visitor", async () => {
    vi.mocked(supabase.auth.getUser).mockResolvedValue({ data: { user: null }, error: new AuthSessionMissingError() });
    await expect((Route.options.beforeLoad as () => Promise<unknown>)()).rejects.toMatchObject({ options: { to: "/auth" } });
  });
  it("rejects an account without confirmed email", async () => {
    vi.mocked(supabase.auth.getUser).mockResolvedValue({ data: { user: { id: "test", email_confirmed_at: null } }, error: null } as unknown as Awaited<ReturnType<typeof supabase.auth.getUser>>);
    await expect((Route.options.beforeLoad as () => Promise<unknown>)()).rejects.toMatchObject({ options: { to: "/auth" } });
  });
  it("accepts an account verified by the auth service", async () => {
    vi.mocked(supabase.auth.getUser).mockResolvedValue({ data: { user: { id: "test", email_confirmed_at: "2026-12-14T00:00:00Z" } }, error: null } as unknown as Awaited<ReturnType<typeof supabase.auth.getUser>>);
    await expect((Route.options.beforeLoad as () => Promise<unknown>)()).resolves.toMatchObject({ user: { id: "test" } });
  });
});
