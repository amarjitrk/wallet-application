package com.example.wallet.config;

import com.example.wallet.model.Account;
import com.example.wallet.repository.AccountRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.math.BigDecimal;

@Configuration
public class DemoDataInitializer {
    @Bean
    CommandLineRunner seedDemoAccount(AccountRepository accounts) {
        return args -> {
            if (!accounts.existsById(1L)) {
                accounts.save(new Account("WALLET-1001", new BigDecimal("1000.00")));
            }
        };
    }
}
