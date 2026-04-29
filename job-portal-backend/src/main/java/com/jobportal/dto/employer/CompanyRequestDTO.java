package com.jobportal.dto.employer;

import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompanyRequestDTO {

    private String name;

    @Size(min = 20, message = "Description must be at least 20 characters")
    private String description;

    private String location;
    private String website;
    private String industry;
    private String size;

    // New fields
    private LocalDate establishedDate;
    private String companySize;
    private String headquarters;
    private String logoUrl;
}
