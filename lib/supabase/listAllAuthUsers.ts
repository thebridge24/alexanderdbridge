import type { SupabaseClient, User } from "@supabase/supabase-js";

const PAGE_SIZE = 1000;

/** Every auth user, read one page at a time (listUsers returns at most one page per call). */
export async function listAllAuthUsers(supabase: SupabaseClient): Promise<User[]> {
  const users: User[] = [];

  for (let page = 1; ; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: PAGE_SIZE });
    if (error) {
      console.warn("Error listing auth users:", error);
      return users;
    }

    users.push(...data.users);
    if (data.users.length < PAGE_SIZE) return users;
  }
}
