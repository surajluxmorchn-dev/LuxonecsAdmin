
package app.mapper;

import java.sql.ResultSet;
import java.sql.SQLException;

import org.springframework.jdbc.core.RowMapper;

import app.entity.EventBooking;

public class EventBookingRowMapper implements RowMapper<EventBooking> {

    @Override
    public EventBooking mapRow(ResultSet rs, int rowNum) throws SQLException {

        EventBooking booking = new EventBooking();

        booking.setBookingId(rs.getLong("booking_id"));
        booking.setBookingReference(rs.getString("booking_reference"));
        booking.setUserId(rs.getString("user_id"));
        booking.setEventId(rs.getLong("event_id"));
        booking.setTicketTypeId(rs.getLong("ticket_type_id"));
        booking.setTicketQuantity(rs.getInt("ticket_quantity"));
        booking.setBookingStatus(rs.getString("booking_status"));

        booking.setCreatedAt(
                rs.getTimestamp("created_at").toLocalDateTime());

        booking.setUpdatedAt(
                rs.getTimestamp("updated_at").toLocalDateTime());

        return booking;
    }
}
