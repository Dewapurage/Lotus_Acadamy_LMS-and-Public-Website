package lk.lotusacademy.identity;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@EnableFeignClients
@ComponentScan(basePackages = {"lk.lotusacademy.shared", "lk.lotusacademy.identity"})
public class IdentityUserServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(IdentityUserServiceApplication.class, args);
    }
}
