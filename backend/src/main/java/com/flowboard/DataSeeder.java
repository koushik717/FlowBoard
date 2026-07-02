package com.flowboard;

import com.flowboard.model.Project;
import com.flowboard.model.Task;
import com.flowboard.model.User;
import com.flowboard.repository.ProjectRepository;
import com.flowboard.repository.TaskRepository;
import com.flowboard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded, skipping...");
            return;
        }
        log.info("Seeding database with initial data...");
        seedData();
        log.info("Database seeding completed: 3 users, 4 projects, 16 tasks created.");
    }

    private void seedData() {
        // ===== USERS =====
        User admin = userRepository.save(User.builder()
                .username("Alex Morgan")
                .email("admin@flowboard.com")
                .password(passwordEncoder.encode("password123"))
                .role("ADMIN")
                .avatarUrl("https://api.dicebear.com/7.x/avataaars/svg?seed=Alex")
                .build());

        User sarah = userRepository.save(User.builder()
                .username("Sarah Chen")
                .email("sarah@flowboard.com")
                .password(passwordEncoder.encode("password123"))
                .role("USER")
                .avatarUrl("https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah")
                .build());

        User mike = userRepository.save(User.builder()
                .username("Mike Johnson")
                .email("mike@flowboard.com")
                .password(passwordEncoder.encode("password123"))
                .role("USER")
                .avatarUrl("https://api.dicebear.com/7.x/avataaars/svg?seed=Mike")
                .build());

        // ===== PROJECTS =====
        Set<User> allMembers = new HashSet<>();
        allMembers.add(admin);
        allMembers.add(sarah);
        allMembers.add(mike);

        Set<User> adminSarah = new HashSet<>();
        adminSarah.add(admin);
        adminSarah.add(sarah);

        Set<User> adminMike = new HashSet<>();
        adminMike.add(admin);
        adminMike.add(mike);

        Project platformRedesign = projectRepository.save(Project.builder()
                .name("Platform Redesign")
                .description("Complete overhaul of the FlowBoard platform UI/UX with modern design principles and component-driven architecture")
                .status(Project.ProjectStatus.ACTIVE)
                .priority(Project.Priority.HIGH)
                .owner(admin)
                .members(new HashSet<>(allMembers))
                .dueDate(LocalDate.now().plusMonths(3))
                .build());

        Project mobileApp = projectRepository.save(Project.builder()
                .name("Mobile App v2")
                .description("Next generation mobile application with offline support, enhanced performance and improved UX")
                .status(Project.ProjectStatus.ACTIVE)
                .priority(Project.Priority.HIGH)
                .owner(sarah)
                .members(new HashSet<>(adminSarah))
                .dueDate(LocalDate.now().plusMonths(4))
                .build());

        Project apiIntegration = projectRepository.save(Project.builder()
                .name("API Integration")
                .description("Integration with third-party APIs including Slack, GitHub, and Jira for seamless workflow automation")
                .status(Project.ProjectStatus.ON_HOLD)
                .priority(Project.Priority.MEDIUM)
                .owner(mike)
                .members(new HashSet<>(adminMike))
                .dueDate(LocalDate.now().plusMonths(6))
                .build());

        Project analytics = projectRepository.save(Project.builder()
                .name("Analytics Dashboard")
                .description("Real-time analytics and reporting dashboard for business insights and decision making")
                .status(Project.ProjectStatus.COMPLETED)
                .priority(Project.Priority.LOW)
                .owner(admin)
                .members(new HashSet<>(allMembers))
                .dueDate(LocalDate.now().minusMonths(1))
                .build());

        // ===== TASKS — Platform Redesign =====
        taskRepository.save(Task.builder()
                .title("Design new landing page")
                .description("Create Figma mockups for the new landing page with hero section and feature highlights")
                .status(Task.TaskStatus.DONE)
                .priority(Task.Priority.HIGH)
                .assignee(sarah)
                .project(platformRedesign)
                .dueDate(LocalDate.now().minusDays(10))
                .build());

        taskRepository.save(Task.builder()
                .title("Implement design system")
                .description("Build reusable component library with design tokens, colors, typography, spacing, and shared utilities")
                .status(Task.TaskStatus.IN_PROGRESS)
                .priority(Task.Priority.HIGH)
                .assignee(admin)
                .project(platformRedesign)
                .dueDate(LocalDate.now().plusDays(14))
                .build());

        taskRepository.save(Task.builder()
                .title("Navigation redesign")
                .description("Redesign top navigation and sidebar for improved usability and accessibility compliance")
                .status(Task.TaskStatus.REVIEW)
                .priority(Task.Priority.MEDIUM)
                .assignee(mike)
                .project(platformRedesign)
                .dueDate(LocalDate.now().plusDays(7))
                .build());

        taskRepository.save(Task.builder()
                .title("Dark mode support")
                .description("Implement full dark mode across all pages and components using CSS custom properties")
                .status(Task.TaskStatus.TODO)
                .priority(Task.Priority.MEDIUM)
                .assignee(sarah)
                .project(platformRedesign)
                .dueDate(LocalDate.now().plusDays(21))
                .build());

        // ===== TASKS — Mobile App v2 =====
        taskRepository.save(Task.builder()
                .title("Setup React Native project")
                .description("Initialize new RN project with TypeScript, navigation library, and state management setup")
                .status(Task.TaskStatus.DONE)
                .priority(Task.Priority.HIGH)
                .assignee(sarah)
                .project(mobileApp)
                .dueDate(LocalDate.now().minusDays(20))
                .build());

        taskRepository.save(Task.builder()
                .title("Implement offline sync")
                .description("Add local SQLite storage with background sync strategy when connectivity is restored")
                .status(Task.TaskStatus.IN_PROGRESS)
                .priority(Task.Priority.HIGH)
                .assignee(sarah)
                .project(mobileApp)
                .dueDate(LocalDate.now().plusDays(10))
                .build());

        taskRepository.save(Task.builder()
                .title("Push notifications")
                .description("Integrate Firebase Cloud Messaging for real-time push notifications on iOS and Android")
                .status(Task.TaskStatus.TODO)
                .priority(Task.Priority.HIGH)
                .assignee(admin)
                .project(mobileApp)
                .dueDate(LocalDate.now().plusDays(18))
                .build());

        taskRepository.save(Task.builder()
                .title("QA testing — v2.0.0-beta")
                .description("Manual and automated QA testing for the beta release candidate across target devices")
                .status(Task.TaskStatus.REVIEW)
                .priority(Task.Priority.MEDIUM)
                .assignee(mike)
                .project(mobileApp)
                .dueDate(LocalDate.now().plusDays(5))
                .build());

        // ===== TASKS — API Integration =====
        taskRepository.save(Task.builder()
                .title("Slack webhook integration")
                .description("Implement Slack incoming webhooks for task notifications and team status updates")
                .status(Task.TaskStatus.TODO)
                .priority(Task.Priority.MEDIUM)
                .assignee(mike)
                .project(apiIntegration)
                .dueDate(LocalDate.now().plusDays(30))
                .build());

        taskRepository.save(Task.builder()
                .title("GitHub repository sync")
                .description("Link GitHub repositories to FlowBoard projects and automatically track commit activity")
                .status(Task.TaskStatus.TODO)
                .priority(Task.Priority.MEDIUM)
                .assignee(admin)
                .project(apiIntegration)
                .dueDate(LocalDate.now().plusDays(35))
                .build());

        taskRepository.save(Task.builder()
                .title("Jira import connector")
                .description("Build bidirectional synchronization between FlowBoard and Jira projects and issues")
                .status(Task.TaskStatus.IN_PROGRESS)
                .priority(Task.Priority.LOW)
                .assignee(mike)
                .project(apiIntegration)
                .dueDate(LocalDate.now().plusDays(40))
                .build());

        taskRepository.save(Task.builder()
                .title("OAuth 2.0 provider support")
                .description("Add OAuth 2.0 authentication support for Google, GitHub, and Microsoft accounts")
                .status(Task.TaskStatus.REVIEW)
                .priority(Task.Priority.HIGH)
                .assignee(admin)
                .project(apiIntegration)
                .dueDate(LocalDate.now().plusDays(25))
                .build());

        // ===== TASKS — Analytics Dashboard =====
        taskRepository.save(Task.builder()
                .title("Data pipeline setup")
                .description("Configure ETL pipeline for aggregating business metrics from multiple data sources")
                .status(Task.TaskStatus.DONE)
                .priority(Task.Priority.HIGH)
                .assignee(admin)
                .project(analytics)
                .dueDate(LocalDate.now().minusDays(30))
                .build());

        taskRepository.save(Task.builder()
                .title("Interactive chart components")
                .description("Build reusable D3.js chart components for line, bar, pie, and funnel visualizations")
                .status(Task.TaskStatus.DONE)
                .priority(Task.Priority.HIGH)
                .assignee(sarah)
                .project(analytics)
                .dueDate(LocalDate.now().minusDays(20))
                .build());

        taskRepository.save(Task.builder()
                .title("Export to PDF/CSV")
                .description("Implement report export functionality supporting PDF generation and CSV data exports")
                .status(Task.TaskStatus.DONE)
                .priority(Task.Priority.MEDIUM)
                .assignee(mike)
                .project(analytics)
                .dueDate(LocalDate.now().minusDays(15))
                .build());

        taskRepository.save(Task.builder()
                .title("Real-time KPI widgets")
                .description("Build live-updating KPI widgets powered by WebSocket for real-time data streaming")
                .status(Task.TaskStatus.DONE)
                .priority(Task.Priority.LOW)
                .assignee(admin)
                .project(analytics)
                .dueDate(LocalDate.now().minusDays(5))
                .build());
    }
}
