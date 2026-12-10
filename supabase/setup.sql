-- Fazenda Boa: banco do modo online.
-- Cole tudo no Supabase em SQL Editor > New query e clique em Run. Pode rodar de novo sem problema.

-- Uma tabela guarda todos os "documentos" do jogo, como o banco do Claude:
--   farms/<jogador>, online/<jogador>, rank/<jogador>, profiles/<jogador>,
--   orders/<hora>/parts/<jogador>, jobs/<id>, gifts/<id>, chat/<id>
create table if not exists public.docs (
  path       text primary key,
  col        text not null,
  id         text not null,
  owner      uuid not null default auth.uid(),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint docs_tamanho check (pg_column_size(data) < 500000),
  constraint docs_caminho check (path = col || '/' || id)
);
create index if not exists docs_col on public.docs (col);
create index if not exists docs_gift_to on public.docs ((data->>'to')) where col = 'gifts';

-- Documentos "pessoais": só o próprio jogador grava (o id do documento é o id dele).
create or replace function public.doc_pessoal(c text) returns boolean
language sql immutable as $$
  select c in ('farms','online','rank','profiles') or c like 'orders/%/parts'
$$;

alter table public.docs enable row level security;
alter table public.docs replica identity full;

drop policy if exists docs_ler on public.docs;
drop policy if exists docs_criar on public.docs;
drop policy if exists docs_mudar on public.docs;
drop policy if exists docs_apagar on public.docs;

-- Ler: qualquer jogador conectado.
create policy docs_ler on public.docs for select to authenticated using (true);

-- Criar: documento pessoal só com o próprio id; o dono registrado é sempre quem criou.
create policy docs_criar on public.docs for insert to authenticated
  with check (owner = auth.uid() and (not public.doc_pessoal(col) or id = auth.uid()::text));

-- Mudar: pessoal só o próprio; pedidos de serviço, presentes e chat qualquer jogador
-- (quem trabalha precisa marcar o serviço como feito).
create policy docs_mudar on public.docs for update to authenticated
  using (not public.doc_pessoal(col) or id = auth.uid()::text)
  with check (not public.doc_pessoal(col) or id = auth.uid()::text);

-- Apagar: pessoal só o próprio; chat só quem escreveu; presente só quem mandou ou quem recebeu;
-- pedido de serviço só quem criou.
create policy docs_apagar on public.docs for delete to authenticated
  using (
    case
      when public.doc_pessoal(col) then id = auth.uid()::text
      when col = 'gifts' then owner = auth.uid() or data->>'to' = auth.uid()::text
      else owner = auth.uid()
    end
  );

-- Atualização parcial (junta os campos novos aos que já existem), respeitando as regras acima.
create or replace function public.doc_update(p text, patch jsonb) returns void
language plpgsql security invoker as $$
begin
  update public.docs set data = data || patch, updated_at = now() where path = p;
  if not found then raise exception 'documento não encontrado: %', p; end if;
end $$;
grant execute on function public.doc_update(text, jsonb) to authenticated;

-- Avisos em tempo real (praça, chat, quadro de serviços, presentes).
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'docs') then
    alter publication supabase_realtime add table public.docs;
  end if;
end $$;

-- Limpeza: tira da praça quem sumiu há mais de 1 dia e mensagens de chat com mais de 2 dias.
-- (Opcional: rode de vez em quando, ou agende em Database > Cron.)
create or replace function public.limpar_antigos() returns void
language sql security definer as $$
  delete from public.docs where col = 'online' and updated_at < now() - interval '1 day';
  delete from public.docs where col = 'chat' and updated_at < now() - interval '2 days';
$$;
