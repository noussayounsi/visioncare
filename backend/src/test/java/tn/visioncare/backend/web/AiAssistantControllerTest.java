package tn.visioncare.backend.web;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import tn.visioncare.backend.service.AiAssistantService;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AiAssistantControllerTest {

    // No API key: the assistant answers from its local knowledge base, no network call.
    private final AiAssistantController controller =
            new AiAssistantController(new AiAssistantService(RestClient.builder(), "", "none", null));

    private static MockHttpServletRequest from(String ip) {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr(ip);
        return request; // no session cookie: each call would have had a new session before the fix
    }

    @Test
    void limitsMessagesPerClientIpEvenWithoutSession() {
        var message = new AiAssistantController.ChatRequest("Bonjour");
        for (int i = 0; i < AiAssistantController.MAX_MESSAGES; i++) controller.chat(message, from("10.0.0.1"));

        assertThatThrownBy(() -> controller.chat(message, from("10.0.0.1")))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("429");
        assertThat(controller.chat(message, from("10.0.0.2")).answer()).isNotBlank();
    }
}
