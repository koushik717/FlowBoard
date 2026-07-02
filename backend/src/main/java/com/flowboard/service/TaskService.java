package com.flowboard.service;

import com.flowboard.dto.task.TaskRequest;
import com.flowboard.dto.task.TaskResponse;
import com.flowboard.exception.ResourceNotFoundException;
import com.flowboard.model.Project;
import com.flowboard.model.Task;
import com.flowboard.model.User;
import com.flowboard.repository.ProjectRepository;
import com.flowboard.repository.TaskRepository;
import com.flowboard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<TaskResponse> getAllTasks(Long projectId) {
        log.debug("Fetching tasks, projectId filter: {}", projectId);
        List<Task> tasks;
        if (projectId != null) {
            tasks = taskRepository.findByProjectId(projectId);
        } else {
            tasks = taskRepository.findAll();
        }
        return tasks.stream().map(this::mapToTaskResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TaskResponse getTaskById(Long id) {
        log.debug("Fetching task with id: {}", id);
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));
        return mapToTaskResponse(task);
    }

    @Transactional
    public TaskResponse createTask(TaskRequest request) {
        log.debug("Creating task: {}", request.getTitle());
        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        User assignee = null;
        if (request.getAssigneeId() != null) {
            assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssigneeId()));
        }

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .status(Task.TaskStatus.valueOf(request.getStatus()))
                .priority(Task.Priority.valueOf(request.getPriority()))
                .assignee(assignee)
                .project(project)
                .dueDate(request.getDueDate())
                .build();

        task = taskRepository.save(task);
        log.info("Task created with id: {}", task.getId());
        return mapToTaskResponse(task);
    }

    @Transactional
    public TaskResponse updateTask(Long id, TaskRequest request) {
        log.debug("Updating task with id: {}", id);
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));

        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        User assignee = null;
        if (request.getAssigneeId() != null) {
            assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getAssigneeId()));
        }

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(Task.TaskStatus.valueOf(request.getStatus()));
        task.setPriority(Task.Priority.valueOf(request.getPriority()));
        task.setAssignee(assignee);
        task.setProject(project);
        task.setDueDate(request.getDueDate());

        task = taskRepository.save(task);
        log.info("Task updated: {}", id);
        return mapToTaskResponse(task);
    }

    @Transactional
    public void deleteTask(Long id) {
        log.debug("Deleting task with id: {}", id);
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task", "id", id));
        taskRepository.delete(task);
        log.info("Task deleted: {}", id);
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getRecentTasks(int limit) {
        return taskRepository.findRecentTasks(PageRequest.of(0, limit))
                .stream().map(this::mapToTaskResponse).collect(Collectors.toList());
    }

    public TaskResponse mapToTaskResponse(Task task) {
        return TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus().name())
                .priority(task.getPriority().name())
                .assigneeId(task.getAssignee() != null ? task.getAssignee().getId() : null)
                .assigneeName(task.getAssignee() != null ? task.getAssignee().getUsername() : null)
                .assigneeAvatarUrl(task.getAssignee() != null ? task.getAssignee().getAvatarUrl() : null)
                .projectId(task.getProject().getId())
                .projectName(task.getProject().getName())
                .dueDate(task.getDueDate())
                .createdAt(task.getCreatedAt())
                .build();
    }
}
