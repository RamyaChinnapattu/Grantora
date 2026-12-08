package com.grantora;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(classes = GrantoraApplication.class)
@ActiveProfiles("test")
class GrantoraApplicationTests {

    @Test
    void contextLoads() {
    }
}
