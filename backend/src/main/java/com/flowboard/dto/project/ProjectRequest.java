package com.flowboard.dto.project;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.Set;

@Data
public class ProjectRequest {

    @NotBlank(message = "Project name is required")
    private String name;

    private String description;

    @NotNull(message = "Status is required")
    private String status;

    @NotNull(message = "Priority is required")
    private String priority;

    private LocalDate dueDate;

    private Set<Long> memberIds;
}
