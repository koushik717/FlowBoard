package com.flowboard.dto.task;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class TaskRequest {

    @NotBlank(message = "Task title is required")
    private String title;

    private String description;

    @NotNull(message = "Status is required")
    private String status;

    @NotNull(message = "Priority is required")
    private String priority;

    private Long assigneeId;

    @NotNull(message = "Project ID is required")
    private Long projectId;

    private LocalDate dueDate;
}
