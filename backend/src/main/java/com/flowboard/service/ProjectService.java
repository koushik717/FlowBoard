package com.flowboard.service;

import com.flowboard.dto.project.ProjectRequest;
import com.flowboard.dto.project.ProjectResponse;
import com.flowboard.exception.ResourceNotFoundException;
import com.flowboard.model.Project;
import com.flowboard.model.Task;
import com.flowboard.model.User;
import com.flowboard.repository.ProjectRepository;
import com.flowboard.repository.TaskRepository;
import com.flowboard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final TaskRepository taskRepository;

    @Transactional(readOnly = true)
    public List<ProjectResponse> getAllProjects() {
        log.debug("Fetching all projects");
        return projectRepository.findAll().stream()
                .map(this::mapToProjectResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProjectById(Long id) {
        log.debug("Fetching project with id: {}", id);
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", id));
        return mapToProjectResponse(project);
    }

    @Transactional
    public ProjectResponse createProject(ProjectRequest request, String ownerEmail) {
        log.debug("Creating project: {}", request.getName());
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", ownerEmail));

        Set<User> members = new HashSet<>();
        if (request.getMemberIds() != null && !request.getMemberIds().isEmpty()) {
            members = new HashSet<>(userRepository.findAllById(request.getMemberIds()));
        }
        members.add(owner);

        Project project = Project.builder()
                .name(request.getName())
                .description(request.getDescription())
                .status(Project.ProjectStatus.valueOf(request.getStatus()))
                .priority(Project.Priority.valueOf(request.getPriority()))
                .owner(owner)
                .members(members)
                .dueDate(request.getDueDate())
                .build();

        project = projectRepository.save(project);
        log.info("Project created with id: {}", project.getId());
        return mapToProjectResponse(project);
    }

    @Transactional
    public ProjectResponse updateProject(Long id, ProjectRequest request) {
        log.debug("Updating project with id: {}", id);
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", id));

        project.setName(request.getName());
        project.setDescription(request.getDescription());
        project.setStatus(Project.ProjectStatus.valueOf(request.getStatus()));
        project.setPriority(Project.Priority.valueOf(request.getPriority()));
        project.setDueDate(request.getDueDate());

        if (request.getMemberIds() != null) {
            Set<User> members = new HashSet<>(userRepository.findAllById(request.getMemberIds()));
            members.add(project.getOwner());
            project.setMembers(members);
        }

        project = projectRepository.save(project);
        log.info("Project updated: {}", id);
        return mapToProjectResponse(project);
    }

    @Transactional
    public void deleteProject(Long id) {
        log.debug("Deleting project with id: {}", id);
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", id));
        projectRepository.delete(project);
        log.info("Project deleted: {}", id);
    }

    public ProjectResponse mapToProjectResponse(Project project) {
        List<Task> tasks = taskRepository.findByProject(project);
        List<ProjectResponse.MemberInfo> memberInfos = project.getMembers().stream()
                .map(m -> ProjectResponse.MemberInfo.builder()
                        .id(m.getId())
                        .username(m.getUsername())
                        .email(m.getEmail())
                        .avatarUrl(m.getAvatarUrl())
                        .build())
                .collect(Collectors.toList());

        return ProjectResponse.builder()
                .id(project.getId())
                .name(project.getName())
                .description(project.getDescription())
                .status(project.getStatus().name())
                .priority(project.getPriority().name())
                .ownerId(project.getOwner().getId())
                .ownerName(project.getOwner().getUsername())
                .members(memberInfos)
                .memberCount(project.getMembers().size())
                .taskCount(tasks.size())
                .dueDate(project.getDueDate())
                .createdAt(project.getCreatedAt())
                .build();
    }
}
