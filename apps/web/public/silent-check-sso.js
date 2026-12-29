// Sessiz oturum kontrolü: Keycloak'ın bu sayfaya döndürdüğü adresi ana sayfadaki keycloak-js'e iletir.
// Yalnızca kendi origin'imize gönderilir (adres tek kullanımlık yetki kodu taşır).
parent.postMessage(location.href, location.origin)
