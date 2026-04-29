package com.jobportal.controller;

import com.jobportal.dto.common.ApiResponse;
import com.jobportal.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.MalformedURLException;
import java.nio.file.Path;

@RestController
@RequiredArgsConstructor
public class FileController {

    private final FileStorageService fileStorageService;

    // ========================
    // RESUME UPLOAD (Job Seekers)
    // ========================

    @PostMapping("/api/seeker/resume/upload")
    @PreAuthorize("hasRole('JOB_SEEKER')")
    public ResponseEntity<ApiResponse<String>> uploadResume(
            @RequestParam("file") MultipartFile file,
            Authentication auth) {
        String url = fileStorageService.storeResume(file);
        return ResponseEntity.ok(ApiResponse.success("Resume uploaded successfully", url));
    }

    // ========================
    // COMPANY LOGO UPLOAD (Employers)
    // ========================

    @PostMapping("/api/employer/company/logo/upload")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<ApiResponse<String>> uploadCompanyLogo(
            @RequestParam("file") MultipartFile file,
            Authentication auth) {
        String url = fileStorageService.storeLogo(file);
        return ResponseEntity.ok(ApiResponse.success("Logo uploaded successfully", url));
    }

    // ========================
    // SERVE FILES (Public)
    // ========================

    @GetMapping("/api/files/{type}/{filename:.+}")
    public ResponseEntity<Resource> serveFile(
            @PathVariable String type,
            @PathVariable String filename) {
        try {
            Path filePath = fileStorageService.resolveFile(type, filename);
            Resource resource = new UrlResource(filePath.toUri());

            String contentType = "application/octet-stream";
            if (filename.endsWith(".pdf"))
                contentType = "application/pdf";
            else if (filename.endsWith(".jpg") || filename.endsWith(".jpeg"))
                contentType = "image/jpeg";
            else if (filename.endsWith(".png"))
                contentType = "image/png";
            else if (filename.endsWith(".webp"))
                contentType = "image/webp";

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                    .body(resource);
        } catch (MalformedURLException e) {
            throw new com.jobportal.exception.ResourceNotFoundException("File not found: " + filename);
        }
    }
}
