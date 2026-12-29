#!/bin/bash
# Production'da (`start`) sırlar zorunlu: boş, repodaki dev varsayılanı ya da zayıf değerle Keycloak açılmaz.
# Backend'deki Security/SecretRules.cs ile aynı kural; bu sırları yalnızca Keycloak kullandığı için burada denetlenir.
# Mesajlar sırrın kendisini içermez (log'a sızmasın).
set -euo pipefail

min_length=16
failed=0

check_secret() {
  local name="$1" value="$2"
  case "${value,,}" in
    "") echo "HATA: $name boş." >&2; failed=1; return ;;
    admin | keycloak | portfolio | postgres | password | changeme | dev-only-*)
      echo "HATA: $name bilinen bir varsayılan değer." >&2; failed=1; return ;;
  esac
  if ((${#value} < min_length)); then
    echo "HATA: $name en az $min_length karakter olmalı." >&2
    failed=1
  fi
}

if [[ "${1:-}" == "start" ]]; then
  check_secret KEYCLOAK_DB_PASSWORD "${KC_DB_PASSWORD:-}"
  check_secret KC_BOOTSTRAP_ADMIN_PASSWORD "${KC_BOOTSTRAP_ADMIN_PASSWORD:-}"
  check_secret KEYCLOAK_ADMIN_CLIENT_SECRET "${KEYCLOAK_ADMIN_CLIENT_SECRET:-}"
  if ((failed)); then
    echo "Production ayarları uygun değil (.env'i düzelt, bkz. .env.example)." >&2
    exit 1
  fi
fi

exec /opt/keycloak/bin/kc.sh "$@"
