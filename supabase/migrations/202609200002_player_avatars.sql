-- Expand the curated picker without changing existing player identities.
alter table public.app_player_profiles drop constraint app_player_profiles_avatar_check;
alter table public.app_player_profiles add constraint app_player_profiles_avatar_check check (avatar in ('😎','🤖','🦊','🐸','🐙','🦄','🚀','🌵','🍋','🎯','👻','🔥','🤩','🥳','🧐','😈','👽','💀','🐱','🐶','🐼','🐨','🐯','🦁','🐵','🦉','🐧','🦋','🐝','🐢','🦖','🐳','🦈','🦀','🍄','🌻','🍉','🍒','🍍','🥑','🍕','🍩','🎸','🎨','🎲','💎','🌈','⚡'));
alter table public.app_leaderboard drop constraint app_leaderboard_avatar_check;
alter table public.app_leaderboard add constraint app_leaderboard_avatar_check check (avatar in ('😎','🤖','🦊','🐸','🐙','🦄','🚀','🌵','🍋','🎯','👻','🔥','🤩','🥳','🧐','😈','👽','💀','🐱','🐶','🐼','🐨','🐯','🦁','🐵','🦉','🐧','🦋','🐝','🐢','🦖','🐳','🦈','🦀','🍄','🌻','🍉','🍒','🍍','🥑','🍕','🍩','🎸','🎨','🎲','💎','🌈','⚡'));
