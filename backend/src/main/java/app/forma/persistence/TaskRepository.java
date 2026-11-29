package app.forma.persistence;

import app.forma.domain.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.*;
import org.springframework.stereotype.Repository;

@Repository
public class TaskRepository {
  private final JdbcTemplate jdbc;
  private final ObjectMapper json;

  public TaskRepository(JdbcTemplate jdbc, Migrations migrations, ObjectMapper json) {
    this.jdbc = jdbc;
    this.json = json;
  }

  private static LocalDate date(String value) {
    return value == null ? null : LocalDate.parse(value);
  }

  private static Instant instant(String value) {
    return value == null ? null : Instant.parse(value);
  }

  private final RowMapper<Task> mapper =
      (r, n) ->
          new Task(
              r.getString("id"),
              r.getString("title"),
              r.getString("notes"),
              date(r.getString("scheduled_date")),
              date(r.getString("deadline")),
              r.getString("priority"),
              r.getBoolean("completed"),
              r.getInt("estimate_minutes"),
              instant(r.getString("created_at")),
              instant(r.getString("updated_at")),
              instant(r.getString("completed_at")),
              r.getLong("revision"),
              r.getString("project_id"),
              checklist(r.getString("checklist_json")));

  public List<Task> list(String workspace) {
    return jdbc.query(
        "SELECT * FROM tasks WHERE workspace=? ORDER BY created_at,id", mapper, workspace);
  }

  public Optional<Task> find(String workspace, String id) {
    return jdbc
        .query("SELECT * FROM tasks WHERE workspace=? AND id=?", mapper, workspace, id)
        .stream()
        .findFirst();
  }

  public void insert(String workspace, Task t) {
    jdbc.update(
        "INSERT INTO"
            + " tasks(id,workspace,title,notes,scheduled_date,deadline,priority,completed,estimate_minutes,created_at,updated_at,completed_at,revision,project_id,checklist_json)"
            + " VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        t.id(),
        workspace,
        t.title(),
        t.notes(),
        text(t.scheduledDate()),
        text(t.deadline()),
        t.priority(),
        t.completed(),
        t.estimateMinutes(),
        text(t.createdAt()),
        text(t.updatedAt()),
        text(t.completedAt()),
        t.revision(),
        t.projectId(),
        serialize(t.checklist()));
  }

  public boolean update(String workspace, Task t, long expected) {
    return jdbc.update(
            "UPDATE tasks SET"
                + " title=?,notes=?,scheduled_date=?,deadline=?,priority=?,completed=?,estimate_minutes=?,updated_at=?,completed_at=?,revision=?,project_id=?,checklist_json=?"
                + " WHERE workspace=? AND id=? AND revision=?",
            t.title(),
            t.notes(),
            text(t.scheduledDate()),
            text(t.deadline()),
            t.priority(),
            t.completed(),
            t.estimateMinutes(),
            text(t.updatedAt()),
            text(t.completedAt()),
            t.revision(),
            t.projectId(),
            serialize(t.checklist()),
            workspace,
            t.id(),
            expected)
        == 1;
  }

  public boolean delete(String workspace, String id, long revision) {
    return jdbc.update(
            "DELETE FROM tasks WHERE workspace=? AND id=? AND revision=?", workspace, id, revision)
        == 1;
  }

  public void history(String id, boolean completed, Instant now) {
    jdbc.update(
        "INSERT INTO task_status_history VALUES(?,?,?,?)",
        UUID.randomUUID().toString(),
        id,
        completed,
        now.toString());
  }

  private List<ChecklistItem> checklist(String value) {
    try {
      return List.copyOf(json.readValue(value, new TypeReference<List<ChecklistItem>>() {}));
    } catch (Exception e) {
      throw new IllegalStateException("Unable to read task checklist", e);
    }
  }

  private String serialize(List<ChecklistItem> items) {
    try {
      return json.writeValueAsString(items);
    } catch (Exception e) {
      throw new IllegalArgumentException("Invalid task checklist", e);
    }
  }

  private static String text(Object value) {
    return value == null ? null : value.toString();
  }
}
