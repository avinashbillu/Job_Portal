package com.jobportal.dto.employer;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CompanyCreateDTO {

    @NotBlank(message = "Company name is required")
    private String name;

    @NotBlank(message = "Description is required")
    @Size(min = 20, message = "Description must be at least 20 characters")
    private String description;

    @NotBlank(message = "Location is required")
    private String location;

    private String website;
    private String industry;
    private String size;
    private String logoUrl;
}
