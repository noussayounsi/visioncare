package tn.visioncare.backend.config;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class AdminSeederTest {

    @Test
    void refusesBlankShortAndPubliclyDocumentedPasswords() {
        assertThat(AdminSeeder.isAcceptable(null)).isFalse();
        assertThat(AdminSeeder.isAcceptable("")).isFalse();
        assertThat(AdminSeeder.isAcceptable("Court_123")).isFalse();
        assertThat(AdminSeeder.isAcceptable("ChangeMe_Admin_2026!")).isFalse();
        assertThat(AdminSeeder.isAcceptable("Une-Phrase-Secrete-42")).isTrue();
    }
}
