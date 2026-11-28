package lk.lotusacademy.shared.supabase;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "supabase")
public class SupabaseProperties {
    private String url = "";
    private String publishableKey = "";
    private String secretKey = "";
    private String jwksUrl = "";
}
