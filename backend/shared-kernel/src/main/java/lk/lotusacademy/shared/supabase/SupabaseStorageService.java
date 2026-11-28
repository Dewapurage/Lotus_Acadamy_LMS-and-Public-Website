package lk.lotusacademy.shared.supabase;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Service
@RequiredArgsConstructor
public class SupabaseStorageService {

    private final SupabaseProperties properties;
    private final RestTemplate restTemplate = new RestTemplate();

    public String getPublicUrl(String bucket, String filePath) {
        return String.format("%s/storage/v1/object/public/%s/%s", properties.getUrl(), bucket, filePath);
    }

    public boolean uploadFile(String bucket, String filePath, byte[] fileBytes, String contentType) {
        try {
            String uploadUrl = String.format("%s/storage/v1/object/%s/%s", properties.getUrl(), bucket, filePath);
            
            HttpHeaders headers = new HttpHeaders();
            headers.set("apikey", properties.getSecretKey());
            headers.set("Authorization", "Bearer " + properties.getSecretKey());
            headers.setContentType(MediaType.parseMediaType(contentType != null ? contentType : "application/octet-stream"));
            headers.set("x-upsert", "true");

            HttpEntity<byte[]> requestEntity = new HttpEntity<>(fileBytes, headers);
            ResponseEntity<String> response = restTemplate.exchange(uploadUrl, HttpMethod.POST, requestEntity, String.class);
            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            log.error("Failed to upload file to Supabase storage: bucket={}, path={}, error={}", bucket, filePath, e.getMessage());
            return false;
        }
    }

    public byte[] downloadFile(String bucket, String filePath) {
        try {
            String downloadUrl = String.format("%s/storage/v1/object/%s/%s", properties.getUrl(), bucket, filePath);
            
            HttpHeaders headers = new HttpHeaders();
            headers.set("apikey", properties.getSecretKey());
            headers.set("Authorization", "Bearer " + properties.getSecretKey());

            HttpEntity<Void> requestEntity = new HttpEntity<>(headers);
            ResponseEntity<byte[]> response = restTemplate.exchange(downloadUrl, HttpMethod.GET, requestEntity, byte[].class);
            return response.getBody();
        } catch (Exception e) {
            log.error("Failed to download file from Supabase storage: bucket={}, path={}, error={}", bucket, filePath, e.getMessage());
            return null;
        }
    }
}
