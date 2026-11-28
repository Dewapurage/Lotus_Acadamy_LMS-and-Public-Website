package lk.lotusacademy.cms;

import lk.lotusacademy.shared.security.SupabaseSecurityConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Import;

@SpringBootApplication(scanBasePackages = {"lk.lotusacademy.cms", "lk.lotusacademy.shared"})
@EnableFeignClients
@Import(SupabaseSecurityConfig.class)
public class CommunicationCmsServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CommunicationCmsServiceApplication.class, args);
    }
}
