-- Chat Realtime and bulk conversation activity

create or replace function public.chat_is_conversation_participant(
    p_conversation_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.conversation_participants as cp
        where cp.conversation_id = p_conversation_id
          and cp.user_id = auth.uid()
    );
$$;

revoke all on function public.chat_is_conversation_participant(uuid) from public;
revoke all on function public.chat_is_conversation_participant(uuid) from anon;
grant execute on function public.chat_is_conversation_participant(uuid) to authenticated;

alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.message_requests enable row level security;

grant select on public.conversations to authenticated;
grant select on public.conversation_participants to authenticated;
grant select on public.messages to authenticated;
grant select on public.message_requests to authenticated;

drop policy if exists "chat_realtime_conversations_select"
    on public.conversations;
create policy "chat_realtime_conversations_select"
    on public.conversations
    for select
    to authenticated
    using (public.chat_is_conversation_participant(id));

drop policy if exists "chat_realtime_conversation_participants_select"
    on public.conversation_participants;
create policy "chat_realtime_conversation_participants_select"
    on public.conversation_participants
    for select
    to authenticated
    using (public.chat_is_conversation_participant(conversation_id));

drop policy if exists "chat_realtime_messages_select"
    on public.messages;
create policy "chat_realtime_messages_select"
    on public.messages
    for select
    to authenticated
    using (public.chat_is_conversation_participant(conversation_id));

drop policy if exists "chat_realtime_message_requests_select"
    on public.message_requests;
create policy "chat_realtime_message_requests_select"
    on public.message_requests
    for select
    to authenticated
    using (
        requester_id = auth.uid()
        or target_id = auth.uid()
    );

alter table public.conversation_participants replica identity full;
alter table public.messages replica identity full;
alter table public.message_requests replica identity full;

do $$
begin
    if not exists (
        select 1
        from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'conversations'
    ) then
        execute 'alter publication supabase_realtime add table public.conversations';
    end if;

    if not exists (
        select 1
        from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'conversation_participants'
    ) then
        execute 'alter publication supabase_realtime add table public.conversation_participants';
    end if;

    if not exists (
        select 1
        from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'messages'
    ) then
        execute 'alter publication supabase_realtime add table public.messages';
    end if;

    if not exists (
        select 1
        from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'message_requests'
    ) then
        execute 'alter publication supabase_realtime add table public.message_requests';
    end if;
end;
$$;

drop policy if exists "chat_realtime_broadcast_select"
    on realtime.messages;
create policy "chat_realtime_broadcast_select"
    on realtime.messages
    for select
    to authenticated
    using (
        realtime.messages.extension in ('broadcast', 'postgres_changes')
        and (
            (
                realtime.topic() like 'chat:directory:%'
                and split_part(realtime.topic(), ':', 3) = auth.uid()::text
            )
            or (
                realtime.topic() like 'chat:conversation:%'
                and public.chat_is_conversation_participant(
                    split_part(realtime.topic(), ':', 3)::uuid
                )
            )
        )
    );

drop policy if exists "chat_realtime_broadcast_insert"
    on realtime.messages;
create policy "chat_realtime_broadcast_insert"
    on realtime.messages
    for insert
    to authenticated
    with check (
        realtime.messages.extension = 'broadcast'
        and (
            (
                realtime.topic() like 'chat:directory:%'
                and auth.uid() is not null
            )
            or (
                realtime.topic() like 'chat:conversation:%'
                and public.chat_is_conversation_participant(
                    split_part(realtime.topic(), ':', 3)::uuid
                )
            )
        )
    );

create or replace function public.get_chat_conversation_activity(
    p_conversation_ids uuid[],
    p_viewer_id uuid
)
returns table (
    conversation_id uuid,
    last_message_id uuid,
    last_message_body text,
    last_message_sender_id uuid,
    last_message_created_at timestamptz,
    unread_count bigint
)
language sql
stable
security definer
set search_path = ''
as $$
    with latest as (
        select distinct on (m.conversation_id)
            m.conversation_id,
            m.id,
            m.body,
            m.sender_id,
            m.created_at
        from public.messages as m
        where m.conversation_id = any(p_conversation_ids)
          and m.is_deleted = false
        order by m.conversation_id, m.created_at desc, m.id desc
    ),
    unread as (
        select
            m.conversation_id,
            count(*)::bigint as unread_count
        from public.messages as m
        inner join public.conversation_participants as cp
            on cp.conversation_id = m.conversation_id
           and cp.user_id = p_viewer_id
        where m.conversation_id = any(p_conversation_ids)
          and m.is_deleted = false
          and m.sender_id <> p_viewer_id
          and (
              cp.last_read_at is null
              or m.created_at > cp.last_read_at
          )
        group by m.conversation_id
    )
    select
        c.conversation_id,
        l.id as last_message_id,
        l.body as last_message_body,
        l.sender_id as last_message_sender_id,
        l.created_at as last_message_created_at,
        coalesce(u.unread_count, 0)::bigint as unread_count
    from unnest(p_conversation_ids) as c(conversation_id)
    left join latest as l
        on l.conversation_id = c.conversation_id
    left join unread as u
        on u.conversation_id = c.conversation_id;
$$;

revoke all on function public.get_chat_conversation_activity(uuid[], uuid) from public;
revoke all on function public.get_chat_conversation_activity(uuid[], uuid) from anon;
revoke all on function public.get_chat_conversation_activity(uuid[], uuid) from authenticated;
grant execute on function public.get_chat_conversation_activity(uuid[], uuid) to service_role;
