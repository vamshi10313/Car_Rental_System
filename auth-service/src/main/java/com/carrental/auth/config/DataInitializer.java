package com.carrental.auth.config;

import com.carrental.auth.entity.User;
import com.carrental.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.demo-enabled:false}")
    private boolean demoEnabled;

    @Value("${app.seed.admin-email:}")
    private String adminEmail;

    @Value("${app.seed.admin-password:}")
    private String adminPassword;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (StringUtils.hasText(adminEmail) && StringUtils.hasText(adminPassword)
                && !userRepository.existsByEmail(adminEmail.toLowerCase())) {
            log.info("Creating initial Admin account in auth-service...");
            seed("System Administrator", adminEmail.toLowerCase(), adminPassword,
                    "+91-98765-00001", "Financial District, Hyderabad", User.Role.ROLE_ADMIN);
        }

        if (!demoEnabled || userRepository.count() > 1) {
            return;
        }
        log.info("Seeding demo DriveElite accounts (h2/demo profile) in auth-service...");
        seed("Rajesh Sharma", "owner@apexrentals.com", "owner123", "+91-98765-11111", "Plot 42, Hitech City Main Rd, Madhapur, Hyderabad", User.Role.ROLE_GARAGE_OWNER);
        seed("Vikram Reddy", "owner@siliconwheels.com", "owner123", "+91-98765-22222", "80 Feet Rd, 4th Block, Koramangala, Bengaluru", User.Role.ROLE_GARAGE_OWNER);
        seed("Neha Sharma", "owner@marinecarz.com", "owner123", "+91-98765-33333", "Waterfield Rd, Bandra West, Mumbai", User.Role.ROLE_GARAGE_OWNER);
        seed("Deepak Gupta", "owner@capitalfleet.com", "owner123", "+91-98765-44444", "Connaught Place, Central Delhi", User.Role.ROLE_GARAGE_OWNER);
        seed("Karthik Raman", "owner@marinadrives.com", "owner123", "+91-98765-55555", "Anna Nagar East, Chennai", User.Role.ROLE_GARAGE_OWNER);
        seed("Arun Verma", "owner@pending.com", "owner123", "+91-98765-66666", "Road No 10, Banjara Hills, Hyderabad", User.Role.ROLE_GARAGE_OWNER);
        seed("John Doe", "customer@carrental.com", "customer123", "+91-98765-77777", "Jubilee Hills, Hyderabad", User.Role.ROLE_CUSTOMER);
        seed("Sarah Jenkins", "sarah@example.com", "customer123", "+91-98765-88888", "Indiranagar, Bengaluru", User.Role.ROLE_CUSTOMER);
    }

    private void seed(String name, String email, String rawPassword, String phone, String address, User.Role role) {
        if (!userRepository.existsByEmail(email)) {
            userRepository.save(new User(null, name, email, passwordEncoder.encode(rawPassword), phone, address, role));
        }
    }
}
