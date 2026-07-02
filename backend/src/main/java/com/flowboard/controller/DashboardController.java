package com.flowboard.controller;

import com.flowboard.dto.dashboard.DashboardStats;
import com.flowboard.dto.task.TaskResponse;
import com.flowboard.model.Project;
import com.flowboard.model.Task;
import com.flowboard.repository.ProjectRepository;
import com.flowboard.repository.TaskRepository;
import com.flowboard.service.TaskService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final TaskService taskService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStats> getStats() {
        log.debug("GET /api/dashboard/stats");

        long totalProjects = projectRepository.count();
        long totalTasks = taskRepository.count();
        long completedTasks = taskRepository.countByStatus(Task.TaskStatus.DONE);
        long inProgressTasks = taskRepository.countByStatus(Task.TaskStatus.IN_PROGRESS);
        long todoTasks = taskRepository.countByStatus(Task.TaskStatus.TODO);
        long reviewTasks = taskRepository.countByStatus(Task.TaskStatus.REVIEW);

        long lowPriority = taskRepository.countByPriority(Task.Priority.LOW);
        long mediumPriority = taskRepository.countByPriority(Task.Priority.MEDIUM);
        long highPriority = taskRepository.countByPriority(Task.Priority.HIGH);

        long activeProjects = projectRepository.countByStatus(Project.ProjectStatus.ACTIVE);
        long onHoldProjects = projectRepository.countByStatus(Project.ProjectStatus.ON_HOLD);
        long completedProjects = projectRepository.countByStatus(Project.ProjectStatus.COMPLETED);

        List<TaskResponse> recentTasks = taskService.getRecentTasks(5);

        DashboardStats stats = DashboardStats.builder()
                .totalProjects(totalProjects)
                .totalTasks(totalTasks)
                .completedTasks(completedTasks)
                .inProgressTasks(inProgressTasks)
                .todoTasks(todoTasks)
                .reviewTasks(reviewTasks)
                .tasksByPriority(DashboardStats.TasksByPriority.builder()
                        .low(lowPriority)
                        .medium(mediumPriority)
                        .high(highPriority)
                        .build())
                .projectsByStatus(DashboardStats.ProjectsByStatus.builder()
                        .active(activeProjects)
                        .onHold(onHoldProjects)
                        .completed(completedProjects)
                        .build())
                .recentTasks(recentTasks)
                .build();

        return ResponseEntity.ok(stats);
    }
}
