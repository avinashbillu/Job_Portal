package com.jobportal.service;

import com.jobportal.exception.BusinessException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Logger log = LoggerFactory.getLogger(FileStorageService.class);

    private static final Set<String> RESUME_TYPES = Set.of(
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document");

    private static final Set<String> IMAGE_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp");

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

    @Value("${file.upload-dir:./uploads}")
    private String uploadDir;

    /**
     * Store a resume file. Validates type (PDF/DOC/DOCX) and size (max 5MB).
     * Returns the relative URL path to access the file.
     */
    public String storeResume(MultipartFile file) {
        validateFile(file, RESUME_TYPES, "Only PDF, DOC, and DOCX files are allowed for resumes.");
        return storeFile(file, "resumes");
    }

    /**
     * Store a company logo image. Validates type (JPG/PNG/WEBP) and size (max 5MB).
     * Returns the relative URL path to access the file.
     */
    public String storeLogo(MultipartFile file) {
        validateFile(file, IMAGE_TYPES, "Only JPG, PNG, and WEBP images are allowed for logos.");
        return storeFile(file, "logos");
    }

    private void validateFile(MultipartFile file, Set<String> allowedTypes, String errorMsg) {
        if (file.isEmpty()) {
            throw new BusinessException("File is empty.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BusinessException("File size exceeds the maximum limit of 5MB.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !allowedTypes.contains(contentType)) {
            throw new BusinessException(errorMsg);
        }
    }

    private String storeFile(MultipartFile file, String subDir) {
        try {
            Path dir = Paths.get(uploadDir, subDir).toAbsolutePath().normalize();
            Files.createDirectories(dir);

            String originalName = file.getOriginalFilename();
            String extension = "";
            if (originalName != null && originalName.contains(".")) {
                extension = originalName.substring(originalName.lastIndexOf("."));
            }
            String storedName = UUID.randomUUID() + extension;

            Path targetPath = dir.resolve(storedName);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            log.info("Stored file: {} -> {}", originalName, targetPath);
            return "/api/files/" + subDir + "/" + storedName;
        } catch (IOException e) {
            log.error("Failed to store file: {}", e.getMessage(), e);
            throw new BusinessException("Failed to store file. Please try again.");
        }
    }

    /**
     * Resolve a stored file path for serving.
     */
    public Path resolveFile(String subDir, String filename) {
        Path filePath = Paths.get(uploadDir, subDir).toAbsolutePath().normalize().resolve(filename);
        if (!Files.exists(filePath)) {
            throw new com.jobportal.exception.ResourceNotFoundException("File not found: " + filename);
        }
        return filePath;
    }
}
