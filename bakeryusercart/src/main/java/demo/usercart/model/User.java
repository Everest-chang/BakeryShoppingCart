package demo.usercart.model;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@Table(name = "users")
@ToString(exclude = { "orders" })
public class User {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;
	
	private String username;
	private String email;
	
	@JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
	private String password;
	
	private String name;
	
	// 會員角色：預設為一般會員
	@JsonProperty(access = JsonProperty.Access.READ_ONLY)
	@Enumerated(EnumType.STRING)
	@Column(
	        name = "role",
	        nullable = false,
	        length = 20,
	        columnDefinition = "VARCHAR(20) DEFAULT 'USER'"
	)
	private UserRole role = UserRole.USER;

	// 帳號狀態：預設啟用
	@JsonProperty(access = JsonProperty.Access.READ_ONLY)
	@Column(
	        name = "enabled",
	        nullable = false,
	        columnDefinition = "BOOLEAN DEFAULT TRUE"
	)
	private boolean enabled = true;
	
	@OneToMany(mappedBy = "user", cascade = CascadeType.PERSIST, fetch = FetchType.LAZY, targetEntity = Order.class)
	private List<Order> orders = new ArrayList<>();


}
