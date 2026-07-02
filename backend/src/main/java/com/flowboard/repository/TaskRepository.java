package com.flowboard.repository;

import com.flowboard.model.Project;
import com.flowboard.model.Task;
import com.flowboard.model.User;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByProject(Project project);
    List<Task> findByProjectId(Long projectId);
    List<Task> findByAssignee(User assignee);
    long countByStatus(Task.TaskStatus status);
    long countByPriority(Task.Priority priority);

    @Query("SELECT t FROM Task t ORDER BY t.createdAt DESC")
    List<Task> findRecentTasks(Pageable pageable);

    @Query("SELECT t FROM Task t WHERE t.project.id = :projectId ORDER BY t.createdAt DESC")
    List<Task> findByProjectIdOrderByCreatedAtDesc(@Param("projectId") Long projectId);
}
