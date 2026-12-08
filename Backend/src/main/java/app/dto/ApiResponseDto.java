package app.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponseDTO<T> {

    private Boolean success;

    private Integer status;

    private String message;

    private T data;

    private LocalDateTime timestamp;

    public static <T> ApiResponseDTO<T> success(
            Integer status,
            String message,
            T data) {

        return new ApiResponseDTO<>(
                true,
                status,
                message,
                data,
                LocalDateTime.now()
        );
    }
}