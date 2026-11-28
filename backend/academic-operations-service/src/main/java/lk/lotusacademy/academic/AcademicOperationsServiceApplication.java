package lk.lotusacademy.academic;

import lk.lotusacademy.shared.security.SupabaseSecurityConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Import;

@SpringBootApplication(scanBasePackages = {"lk.lotusacademy.academic", "lk.lotusacademy.shared"})
@EnableFeignClients
@Import(SupabaseSecurityConfig.class)
public class AcademicOperationsServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AcademicOperationsServiceApplication.class, args);
    }
}
