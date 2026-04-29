package com.jobportal.dto.employer;

import com.jobportal.entity.CompanyStatus;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompanyResponseDTO {
    private Long id;
    private String name;
    private String description;
    private String location;
    private String website;
    private String industry;
    private String size;
    private java.time.LocalDate establishedDate;
    private String companySize;
    private String headquarters;
    private String logoUrl;
    private CompanyStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
