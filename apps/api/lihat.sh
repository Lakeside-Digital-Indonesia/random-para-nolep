#!/usr/bin/env bash
# Shows what the local database knows about one account: ./lihat.sh <username or email>
set -euo pipefail
who=${1:?isi username atau email}
docker exec -i rpn-pg psql -U rpn -d rpn -v who="$who" <<'SQL'
\pset footer off
\echo '--- akun'
SELECT username, email, created_at::timestamp(0), (SELECT count(*) FROM sessions WHERE user_id = u.id AND expires_at > now()) AS perangkat, EXISTS (SELECT 1 FROM photos WHERE user_id = u.id) AS foto FROM users u WHERE username = :'who' OR email = lower(:'who');
\echo '--- skill'
SELECT lesson AS materi, min(at)::date AS lulus_pertama, max(at)::date AS lulus_terakhir,
  CASE WHEN max(at) - min(at) >= interval '7 days' THEN 'nempel' WHEN min(at) <= now() - interval '7 days' THEN 'waktunya tes ulang' ELSE 'lulus' END AS status
FROM events e JOIN users u ON u.id = e.user_id WHERE (username = :'who' OR email = lower(:'who')) AND kind = 'passed' GROUP BY lesson ORDER BY 2;
\echo '--- berhenti di'
SELECT lesson AS materi, part + 1 AS bagian FROM places p JOIN users u ON u.id = p.user_id WHERE (username = :'who' OR email = lower(:'who')) AND part > 0;
\echo '--- jumlah kejadian'
SELECT kind AS jenis, count(*) AS jumlah FROM events e JOIN users u ON u.id = e.user_id WHERE username = :'who' OR email = lower(:'who') GROUP BY kind ORDER BY 1;
SQL
