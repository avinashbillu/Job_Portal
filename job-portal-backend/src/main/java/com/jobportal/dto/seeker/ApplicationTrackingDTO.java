package com.jobportal.dto.seeker;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationTrackingDTO {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TimelineItem {
        private String status;
        private LocalDate date;
        private boolean completed;
    }

    private String jobTitle;
    private String company;
    private com.jobportal.entity.ApplicationStatus status;
    private List<TimelineItem> timeline;
}

