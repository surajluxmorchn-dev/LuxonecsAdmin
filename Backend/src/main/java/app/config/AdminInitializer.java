
package app.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import app.dao.AdminDao;

@Configuration
public class AdminInitializer {

    @Value("${app.admin.initial-password:}")
    private String initialPassword;

    @Bean
    public CommandLineRunner createDefaultAdmin(
            AdminDao adminDAO,
            PasswordEncoder passwordEncoder) {

        return args -> {

            String adminEmail = "manimaran2151@gmail.com";

            // Check whether the admin exists
            var existingAdmin = adminDAO.findByEmail(adminEmail);

            if (existingAdmin.isPresent()) {
                System.out.println("Admin already exists. No password change.");
                return;
            }

            throw new IllegalStateException(
                    "Admin account not found: " + adminEmail
            );
        };
    }
}
