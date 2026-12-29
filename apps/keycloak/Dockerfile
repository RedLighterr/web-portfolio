# Keycloak image'ı (docs/KEYCLOAK.md §5). Dev'de `start-dev`, prod'da `start --optimized` ile çalışır (compose `command`).
# Sürüm sabit: yükseltirken sürüm notlarını ve realm import'unu dene.
FROM quay.io/keycloak/keycloak:26.8.4 AS builder

# Build-time seçenekler: `start --optimized` bunları çalışırken değiştiremez.
ENV KC_DB=postgres
ENV KC_HEALTH_ENABLED=true
ENV KC_HTTP_RELATIVE_PATH=/auth
RUN /opt/keycloak/bin/kc.sh build

FROM quay.io/keycloak/keycloak:26.8.4
COPY --from=builder /opt/keycloak/ /opt/keycloak/
COPY realm-export/ /opt/keycloak/data/import/
COPY --chmod=755 entrypoint.sh /opt/keycloak/bin/portfolio-entrypoint.sh

ENV KC_DB=postgres
ENV KC_HEALTH_ENABLED=true
ENV KC_HTTP_RELATIVE_PATH=/auth

# 8080: /auth (nginx üzerinden). 9000: yönetim arayüzü (health) — hiçbir yerde yayınlanmaz.
EXPOSE 8080

ENTRYPOINT ["/opt/keycloak/bin/portfolio-entrypoint.sh"]
