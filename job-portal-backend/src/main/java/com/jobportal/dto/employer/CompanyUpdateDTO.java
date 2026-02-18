package com.jobportal.dto.employer;

import jakarta.validation.constraints.Size;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CompanyUpdateDTO {

    private String name;

    @Size(min = 20, message = "Description must be at least 20 characters")
    private String description;

    private String location;
    private String website;
    private String industry;
    private String size;
    private String logoUrl;
}
