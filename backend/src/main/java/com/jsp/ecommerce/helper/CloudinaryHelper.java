package com.jsp.ecommerce.helper;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

@Component
public class CloudinaryHelper {

    private static final Logger log = LoggerFactory.getLogger(CloudinaryHelper.class);

    @Value("${cloudinary.cloud.name}")
    private String name;

    @Value("${cloudinary.api.key}")
    private String key;

    @Value("${cloudinary.api.secret}")
    private String secret;

    @SuppressWarnings("rawtypes")
    public String saveImage(MultipartFile image) {
        if (image == null || image.isEmpty()) {
            return null;
        }

        Cloudinary cloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", name,
                "api_key", key,
                "api_secret", secret));

        try {
            byte[] picture = image.getBytes();
            Map result = cloudinary.uploader()
                    .upload(picture, ObjectUtils.asMap("folder", "ecommerce"));
            Object secureUrl = result.get("secure_url");
            Object url = result.get("url");
            return secureUrl != null ? secureUrl.toString() : (url != null ? url.toString() : null);
        } catch (Exception e) {
            log.error("Cloudinary image upload failed: {}", e.getMessage(), e);
            return null;
        }
    }
}
