
package app.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@Entity
@Table(name = "user")
public class User {

	@Id
	@Column(name="user_id")
	private String userId;
<<<<<<< Updated upstream
	private String userName;
	private String email;
	private String password;
	private String userLocation;
=======



  @Column(name = "user_name", length = 150)
    private String userName;

    @Column(name = "email", length = 150)
    private String email;

    @Column(name = "password", length = 255)
    private String password;

    @Column(name = "user_location", length = 255)
    private String userLocation;



>>>>>>> Stashed changes
	
	private Long phoneno;
	
	private String status;
	private LocalDateTime createdAt;
	private String createdBy;
	private LocalDateTime updatedAt;
	private String updatedBy;
	
	private String role;

}
