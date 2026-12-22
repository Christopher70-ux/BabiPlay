package com.babiplay;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ApiTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    JsonMapper json;

    // ---------- catalogue ----------

    @Test
    void demoCatalogueIsPublicAndFiltersByPlatform() throws Exception {
        mvc.perform(get("/api/games")).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(20)));
        mvc.perform(get("/api/games").param("platform", "PS3"))
                .andExpect(jsonPath("$", hasSize(10)))
                .andExpect(jsonPath("$[*].offers[0].platform", everyItem(matchesPattern("PS3"))));
        mvc.perform(get("/api/games").param("platform", "XBOX")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/services")).andExpect(jsonPath("$", hasSize(4)));
    }

    @Test
    void unpublishedGameIsHiddenFromThePublic() throws Exception {
        create(gameJson("Jeu caché", false, 5)).andExpect(status().isCreated());

        mvc.perform(get("/api/games")).andExpect(jsonPath("$[*].slug", not(hasItem("jeu-cache"))));
        mvc.perform(get("/api/games/jeu-cache")).andExpect(status().isNotFound());
        mvc.perform(get("/api/admin/games").with(admin())).andExpect(jsonPath("$[*].slug", hasItem("jeu-cache")));
    }

    @Test
    void sameTitleGetsAnotherSlugAndBadFieldsAreNamed() throws Exception {
        create(gameJson("Été à Abidjan", true, 1)).andExpect(jsonPath("$.slug").value("ete-a-abidjan"));
        create(gameJson("Été à Abidjan", true, 1)).andExpect(jsonPath("$.slug").value("ete-a-abidjan-2"));
        create(gameJson("", true, -1)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.title").value("Indiquez le titre."))
                .andExpect(jsonPath("$.errors['offers[0].stock']").exists());
    }

    @Test
    void staleFormCannotOverwriteStock() throws Exception {
        JsonNode game = body(create(gameJson("Jeu", true, 5)));
        String url = "/api/admin/games/" + game.get("id").asLong();

        mvc.perform(withJson(put(url), game.toString())).andExpect(status().isOk());
        confirm(orderId(game, 2)).andExpect(status().isOk());
        mvc.perform(withJson(put(url), game.toString())).andExpect(status().isConflict());
        assertThat(stock("jeu")).isEqualTo(3);
    }

    // ---------- commandes ----------

    @Test
    void priceComesFromTheDatabase() throws Exception {
        JsonNode game = body(create(gameJson("Jeu", true, 5)));
        place(game, 2, "07 00 00 00 00").andExpect(status().isCreated())
                .andExpect(jsonPath("$.reference", matchesPattern("BP-[A-Z2-9]{6}")))
                .andExpect(jsonPath("$.status").value("NEW"))
                .andExpect(jsonPath("$.total").value(15000));
    }

    @Test
    void impossibleOrdersAreRefused() throws Exception {
        JsonNode game = body(create(gameJson("Jeu", true, 1)));
        place(game, 2, "07 00 00 00 00").andExpect(status().isConflict());
        place(game, 1, "123").andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.phone").exists());

        JsonNode hidden = body(create(gameJson("Caché", false, 5)));
        place(hidden, 1, "07 00 00 00 00").andExpect(status().isConflict());
    }

    @Test
    void stockFollowsTheOrderStatus() throws Exception {
        JsonNode game = body(create(gameJson("Jeu", true, 5)));
        long id = orderId(game, 2);
        assertThat(stock("jeu")).isEqualTo(5);

        confirm(id).andExpect(status().isOk());
        assertThat(stock("jeu")).isEqualTo(3);
        confirm(id).andExpect(status().isConflict());
        assertThat(stock("jeu")).isEqualTo(3);

        changeStatus(id, "CANCELLED").andExpect(status().isOk());
        assertThat(stock("jeu")).isEqualTo(5);
        changeStatus(id, "CONFIRMED").andExpect(status().isConflict());
    }

    @Test
    void confirmationNeedsEnoughStock() throws Exception {
        JsonNode game = body(create(gameJson("Jeu", true, 1)));
        long first = orderId(game, 1);
        long second = orderId(game, 1);

        confirm(first).andExpect(status().isOk());
        confirm(second).andExpect(status().isConflict());
        assertThat(stock("jeu")).isZero();
    }

    // ---------- accès ----------

    @Test
    void backofficeIsClosedToVisitors() throws Exception {
        mvc.perform(get("/api/admin/orders")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/orders")).andExpect(status().is4xxClientError());
        mvc.perform(delete("/api/admin/games/1").with(csrf())).andExpect(status().isUnauthorized());
        // Connecté mais sans jeton CSRF.
        mvc.perform(delete("/api/admin/games/1").with(admin())).andExpect(status().isForbidden());
    }

    @Test
    void loginOpensASession() throws Exception {
        login("faux", "10.0.0.1").andExpect(status().isUnauthorized());
        MockHttpSession session = (MockHttpSession) login("mot-de-passe-de-test", "10.0.0.1")
                .andExpect(status().isNoContent()).andReturn().getRequest().getSession();
        mvc.perform(get("/api/auth/me").session(session)).andExpect(jsonPath("$.username").value("admin"));
        mvc.perform(get("/api/admin/orders").session(session)).andExpect(status().isOk());
    }

    @Test
    void repeatedLoginsAreSlowedDown() throws Exception {
        for (int i = 0; i < 20; i++) {
            login("faux", "10.0.0.2").andExpect(status().isUnauthorized());
        }
        login("mot-de-passe-de-test", "10.0.0.2").andExpect(status().isTooManyRequests());
        login("mot-de-passe-de-test", "10.0.0.3").andExpect(status().isNoContent());
    }

    // ---------- images et réglages ----------

    @Test
    void onlyRealImagesAreAccepted() throws Exception {
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1a, '\n', 0, 0, 0, 0};
        String url = body(upload("photo.png", png).andExpect(status().isCreated())).get("url").asString();
        mvc.perform(get(url)).andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG)).andExpect(content().bytes(png));

        upload("photo.png", "<script>alert(1)</script>".getBytes()).andExpect(status().isBadRequest());
        mvc.perform(get("/api/images/..%2Fpom.xml")).andExpect(status().is4xxClientError());
    }

    @Test
    void settingsAreValidatedAndPublic() throws Exception {
        String valid = """
                {"currency":"FCFA","country":"","whatsapp":"2250700000000","email":"","demoMode":false}""";
        mvc.perform(withJson(put("/api/admin/settings"), valid)).andExpect(status().isOk());
        mvc.perform(get("/api/settings")).andExpect(jsonPath("$.whatsapp").value("2250700000000"))
                .andExpect(jsonPath("$.demoMode").value(false));
        mvc.perform(withJson(put("/api/admin/settings"), valid.replace("2250700000000", "+225 07")))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.whatsapp").exists());
    }

    // ---------- aides ----------

    private static RequestPostProcessor admin() {
        return user("admin").roles("ADMIN");
    }

    private static MockHttpServletRequestBuilder withJson(MockHttpServletRequestBuilder request, String body) {
        return request.with(admin()).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private static String gameJson(String title, boolean published, int stock) {
        return """
                {"title":"%s","genre":"Sport","description":"Texte","featured":false,"published":%s,
                 "coverMotif":"ballon","coverColor":"#000000","coverAccent":"#ffffff","coverDark":"#111111",
                 "offers":[{"platform":"PS4","price":7500,"stock":%d}]}""".formatted(title, published, stock);
    }

    private ResultActions create(String game) throws Exception {
        return mvc.perform(withJson(post("/api/admin/games"), game));
    }

    private ResultActions place(JsonNode game, int quantity, String phone) throws Exception {
        return mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content("""
                {"customerName":"Awa","phone":"%s","city":"Cocody","lines":[{"offerId":%d,"quantity":%d}]}"""
                .formatted(phone, game.get("offers").get(0).get("id").asLong(), quantity))
                .with(from("10.1." + (int) (Math.random() * 250) + "." + (int) (Math.random() * 250))));
    }

    private long orderId(JsonNode game, int quantity) throws Exception {
        return body(place(game, quantity, "07 00 00 00 00")).get("id").asLong();
    }

    private ResultActions confirm(long id) throws Exception {
        return changeStatus(id, "CONFIRMED");
    }

    private ResultActions changeStatus(long id, String status) throws Exception {
        return mvc.perform(withJson(put("/api/admin/orders/" + id + "/status"), "{\"status\":\"" + status + "\"}"));
    }

    private int stock(String slug) throws Exception {
        return body(mvc.perform(get("/api/games/" + slug))).get("offers").get(0).get("stock").asInt();
    }

    private ResultActions login(String password, String ip) throws Exception {
        return mvc.perform(post("/api/auth/login").with(csrf()).with(from(ip))
                .param("username", "admin").param("password", password));
    }

    private ResultActions upload(String name, byte[] content) throws Exception {
        return mvc.perform(multipart("/api/admin/images").file(new MockMultipartFile("file", name, null, content))
                .with(admin()).with(csrf()));
    }

    private static RequestPostProcessor from(String ip) {
        return (MockHttpServletRequest request) -> {
            request.setRemoteAddr(ip);
            return request;
        };
    }

    private JsonNode body(ResultActions result) throws Exception {
        return json.readTree(result.andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8));
    }
}
