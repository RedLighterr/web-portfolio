using System.Runtime.CompilerServices;
using System.Text.Json;
using Backend.Security;

namespace Backend.Tests;

// apps/keycloak/realm-export/portfolio-realm.json ile backend'in sözleşmesi: rol adları, audience, claim adı ve
// repoya sır/kullanıcı girmemesi. JSON konsoldan dışa aktarılarak güncellendiğinde bu kurallar kaybolmasın.
public class RealmExportTests
{
    private static readonly JsonElement Realm = Load();

    private static JsonElement Load([CallerFilePath] string thisFile = "")
    {
        var path = Path.Combine(Path.GetDirectoryName(thisFile)!, "..", "..", "keycloak", "realm-export", "portfolio-realm.json");
        return JsonDocument.Parse(File.ReadAllText(path)).RootElement;
    }

    private static JsonElement Client(string id) =>
        Realm.GetProperty("clients").EnumerateArray().Single(c => c.GetProperty("clientId").GetString() == id);

    private static JsonElement MapperConfig(string type) =>
        Client("portfolio-web").GetProperty("protocolMappers").EnumerateArray()
            .Single(m => m.GetProperty("protocolMapper").GetString() == type).GetProperty("config");

    [Fact]
    public void Contains_no_people_and_no_literal_secrets()
    {
        Assert.All(Realm.GetProperty("users").EnumerateArray(), user =>
        {
            Assert.True(user.TryGetProperty("serviceAccountClientId", out _));
            Assert.False(user.TryGetProperty("credentials", out _));
        });
        foreach (var client in Realm.GetProperty("clients").EnumerateArray())
            if (client.TryGetProperty("secret", out var secret))
                Assert.Matches(@"^\$\{[A-Z_]+\}$", secret.GetString());
        // Konsoldan alınan dışa aktarım imza anahtarlarını da içerebilir.
        Assert.False(Realm.TryGetProperty("components", out _));
    }

    [Fact]
    public void Registration_is_closed_and_brute_force_protection_is_on()
    {
        Assert.False(Realm.GetProperty("registrationAllowed").GetBoolean());
        Assert.True(Realm.GetProperty("bruteForceProtected").GetBoolean());
    }

    [Fact]
    public void Web_client_uses_only_code_flow_with_pkce_and_limited_scope()
    {
        var web = Client("portfolio-web");
        Assert.True(web.GetProperty("publicClient").GetBoolean());
        Assert.True(web.GetProperty("standardFlowEnabled").GetBoolean());
        Assert.False(web.GetProperty("implicitFlowEnabled").GetBoolean());
        Assert.False(web.GetProperty("directAccessGrantsEnabled").GetBoolean());
        Assert.False(web.GetProperty("fullScopeAllowed").GetBoolean());
        Assert.Equal("S256", web.GetProperty("attributes").GetProperty("pkce.code.challenge.method").GetString());
    }

    [Fact]
    public void No_client_exchanges_a_password_for_a_token()
    {
        // Parolayla doğrudan token, admin'in OTP zorunluluğunu atlatır. Yerleşik admin-cli bunu varsayılan olarak yapar.
        Assert.False(Client("admin-cli").GetProperty("enabled").GetBoolean());
        Assert.All(Realm.GetProperty("clients").EnumerateArray(),
            client => Assert.False(client.GetProperty("directAccessGrantsEnabled").GetBoolean()));
    }

    [Fact]
    public void Roles_audience_and_claim_name_match_the_backend()
    {
        var roles = Realm.GetProperty("roles").GetProperty("realm").EnumerateArray().Select(r => r.GetProperty("name").GetString());
        Assert.Equal([Roles.PrivateViewer, Roles.Admin], roles);
        Assert.Equal(new KeycloakOptions().Audience, MapperConfig("oidc-audience-mapper").GetProperty("included.custom.audience").GetString());
        Assert.Equal(KeycloakClaims.Roles, MapperConfig("oidc-usermodel-realm-role-mapper").GetProperty("claim.name").GetString());
    }

    [Fact]
    public void Service_account_is_read_only()
    {
        var account = Realm.GetProperty("users").EnumerateArray().Single();
        var granted = account.GetProperty("clientRoles").GetProperty("realm-management").EnumerateArray().Select(r => r.GetString());
        Assert.Equal(["query-users", "view-users"], granted.Order());
        // Admin REST API, token'da bu scope'un eklediği audience'ı ister (yoksa 401).
        Assert.Contains("kc-admin-api", Client("portfolio-admin-cli").GetProperty("defaultClientScopes").EnumerateArray().Select(s => s.GetString()));
    }
}
