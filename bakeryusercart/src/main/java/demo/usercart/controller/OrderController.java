package demo.usercart.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import demo.usercart.dto.CheckoutRequest;
import demo.usercart.model.User;
import demo.usercart.service.AuthService;
import demo.usercart.model.Order;
import demo.usercart.service.OrderService;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

	@Autowired
	private OrderService orderService;

	@Autowired
	private AuthService authService;

	
	// 結帳並建立訂單
	@PostMapping
	public ResponseEntity<Order> createOrder(
	        @RequestBody CheckoutRequest request,
	        @RequestHeader(
	                value = "Authorization",
	                required = false
	        ) String authorization
	) {
	    User loginUser =
	            authService.requireEnabledUser(authorization);

	    Order order = orderService.checkout(
	            loginUser.getUsername(),
	            request
	    );

	    return ResponseEntity
	            .status(HttpStatus.CREATED)
	            .body(order);
	}

	// 查詢自己的訂單
	@GetMapping("/{username}")
	public ResponseEntity<?> getOrdersByUsername(
	        @PathVariable String username,
	        @RequestHeader(
	                value = "Authorization",
	                required = false
	        ) String authorization
	) {
	    User loginUser =
	            authService.requireEnabledUser(authorization);

	    // 網址指定的帳號必須與登入會員相同
	    if (!loginUser.getUsername().equals(username)) {
	        return ResponseEntity
	                .status(HttpStatus.FORBIDDEN)
	                .build();
	    }

	    return ResponseEntity.ok(
	            orderService.getOrdersByUsername(
	                    loginUser.getUsername()
	            )
	    );
	}

	// 查詢自己的單筆訂單
	@GetMapping("/orderid/{orderid}")
	public ResponseEntity<?> getOrdersById(
	        @PathVariable Integer orderid,
	        @RequestHeader(
	                value = "Authorization",
	                required = false
	        ) String authorization
	) {
	    User loginUser =
	            authService.requireEnabledUser(authorization);

	    Order order = orderService.getOrdersById(orderid);

	    // 訂單不存在或不屬於本人，統一回傳 404
	    if (order == null
	            || order.getUser() == null
	            || !loginUser.getId().equals(
	                    order.getUser().getId()
	            )) {
	        return ResponseEntity.notFound().build();
	    }

	    return ResponseEntity.ok(order);
	}
	
	// 全部訂單將由後續專用的管理員 API 提供
	@GetMapping
	public ResponseEntity<?> getAllOrders(
	        @RequestHeader(
	                value = "Authorization",
	                required = false
	        ) String authorization
	) {
	    authService.requireEnabledUser(authorization);

	    return ResponseEntity
	            .status(HttpStatus.FORBIDDEN)
	            .build();
	}
}