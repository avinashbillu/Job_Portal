package com.jobportal.dto.seeker;

import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SavedJobResponseDTO {
    private Long id;
    private Long jobId;
    private String jobTitle;
    private String companyName;
    private String location;
    private LocalDateTime savedAt;
}
