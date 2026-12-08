package app.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import app.dao.EventDao;
import app.dto.EventResponseDto;
import app.entity.Event;
import app.service.EventService;

@Service
public class EventServiceImpl implements EventService {

    private final EventDao eventDao;

    public EventServiceImpl(EventDao eventDao) {
        this.eventDao = eventDao;
    }

    @Override
    public List<EventResponseDto> getAllEvents() {

        List<Event> events = eventDao.getAllEvents();

        return events.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public EventResponseDto getEventById(Long eventId) {

        Event event = eventDao.getEventById(eventId);

        return convertToDto(event);
    }

    private EventResponseDto convertToDto(Event event) {

        EventResponseDto dto = new EventResponseDto();

        dto.setEventId(event.getEventId());
        dto.setEventName(event.getEventName());
        dto.setCategory(event.getCategory());
        dto.setLocation(event.getLocation());
        dto.setEventDate(event.getEventDate());
        dto.setStartTime(event.getStartTime());
        dto.setEndTime(event.getEndTime());
        dto.setDescription(event.getDescription());
        dto.setEventImageUrl(event.getEventImageUrl());

        return dto;
    }
}
