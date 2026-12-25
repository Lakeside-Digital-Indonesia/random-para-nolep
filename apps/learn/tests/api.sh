#!/usr/bin/env bash
# The real API for a browser test, on a database of its own. Stops and drops it on Ctrl+C or kill.
#   tests/api.sh <name> <api port> <app port>
# It can only ever open databases called rpn_tes_<name>, so Bryan's accounts in "rpn" stay out of reach.
set -euo pipefail
name=${1:?name, such as q04} port=${2:?api port} app=${3:?port of the app under test}
[[ $name =~ ^[a-z0-9]+$ ]] || { echo "The name may only have small letters and digits" >&2; exit 1; }
for one in "$port" "$app"; do
  [[ $one =~ ^4[67][0-9]{2}$ && $one != 4600 ]] || { echo "Port $one is not for tests, use 4601 to 4799" >&2; exit 1; }
done
main=$(git worktree list --porcelain | sed -n '1s/^worktree //p') db=rpn_tes_$name
password=$(sed -n 's/^PG_PASSWORD=//p' "$main/apps/api/.env")
# This checkout's own build if there is one, so a change to the API is what gets tested.
server=$(git rev-parse --show-toplevel)/apps/api/target/debug/rpn-api
[[ -x $server ]] || server=$main/apps/api/target/debug/rpn-api
[[ -x $server ]] || { echo "Build it first: cd $main/apps/api && cargo build" >&2; exit 1; }
sql() { docker exec rpn-pg psql -qAtU rpn -d postgres -c "$1"; }
sql "DROP DATABASE IF EXISTS $db WITH (FORCE)" >/dev/null 2>&1
sql "CREATE DATABASE $db"
export DATABASE_URL="postgres://rpn:$password@127.0.0.1:5434/$db" LISTEN="127.0.0.1:$port" APP_URL="http://127.0.0.1:$app"
export APP_ENV=lokal SMTP_URL=smtp://127.0.0.1:1025 MAIL_FROM="RPN tes <tes@contoh.test>" LIMIT_SCALE=1000 TRUST_PROXY=0
# Away from any .env, so nothing can come in from there.
cd "$(mktemp -d)"
"$server" contoh
"$server" & pid=$!
trap 'kill $pid 2>/dev/null || true; wait $pid 2>/dev/null || true; sql "DROP DATABASE IF EXISTS $db WITH (FORCE)" >/dev/null 2>&1' EXIT
trap 'exit 0' INT TERM
echo "API on 127.0.0.1:$port with $(docker exec rpn-pg psql -qAtU rpn -d "$db" -c 'SELECT current_database()'), for the app on $app, from $server"
wait $pid
