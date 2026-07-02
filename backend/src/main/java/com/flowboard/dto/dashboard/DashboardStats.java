package com.flowboard.dto.dashboard;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.flowboard.dto.task.TaskResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DashboardStats {
    private long totalProjects;
    private long totalTasks;
    private long completedTasks;
    private long inProgressTasks;
    private long todoTasks;
    private long reviewTasks;
    private TasksByPriority tasksByPriority;
    private ProjectsByStatus projectsByStatus;
    private List<TaskResponse> recentTasks;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TasksByPriority {
        private long low;
        private long medium;
        private long high;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectsByStatus {
        private long active;
        private long onHold;
        private long completed;
    }
}
