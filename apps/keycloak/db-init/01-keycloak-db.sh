#!/bin/bash
# Keycloak'ın kendi veritabanı ve kullanıcısı (uygulama DB'siyle aynı Postgres, ayrı veritabanı).
# Postgres image'ı bunu yalnızca volume İLK oluşturulurken çalıştırır.
set -euo pipefail

: "${KEYCLOAK_DB_PASSWORD:?KEYCLOAK_DB_PASSWORD gerekli}"

# Değerler psql değişkeniyle geçer (:'x' / :"x" tırnaklar) — şifredeki özel karakter SQL'i bozmaz.
psql -v ON_ERROR_STOP=1 -v password="$KEYCLOAK_DB_PASSWORD" -v appdb="$POSTGRES_DB" \
  --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
CREATE ROLE keycloak LOGIN PASSWORD :'password';
CREATE DATABASE keycloak OWNER keycloak;
-- İki veritabanı birbirine kapalı: keycloak kullanıcısı uygulama verisine bağlanamaz.
REVOKE CONNECT ON DATABASE :"appdb" FROM PUBLIC;
REVOKE CONNECT ON DATABASE keycloak FROM PUBLIC;
SQL
