
package app.mapper;

import java.sql.ResultSet;
import java.sql.SQLException;

import org.springframework.jdbc.core.RowMapper;

import app.entity.Event;

public class EventRowMapper implements RowMapper<Event> {

    @Override
    public Event mapRow(ResultSet rs, int rowNum) throws SQLException {

        Event event = new Event();

        event.setEventId(rs.getLong("event_id"));
        event.setEventName(rs.getString("event_name"));
        event.setCategory(rs.getString("category"));
        event.setLocation(rs.getString("location"));

        event.setEventDate(
            rs.getDate("event_date").toLocalDate()
        );

        event.setStartTime(
            rs.getTime("start_time").toLocalTime()
        );

        event.setEndTime(
            rs.getTime("end_time") != null
                ? rs.getTime("end_time").toLocalTime()
                : null
        );

        event.setDescription(rs.getString("description"));
        event.setEventImageUrl(rs.getString("event_image_url"));
        event.setEventStatus(rs.getString("event_status"));

        event.setCreatedAt(
            rs.getTimestamp("created_at").toLocalDateTime()
        );

        event.setUpdatedAt(
            rs.getTimestamp("updated_at").toLocalDateTime()
        );

        return event;
    }
}
