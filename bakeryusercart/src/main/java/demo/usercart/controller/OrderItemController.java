package demo.usercart.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import demo.usercart.model.Order;
import demo.usercart.model.User;
import demo.usercart.service.AuthService;
import demo.usercart.service.OrderItemService;
import demo.usercart.service.OrderService;

@RestController
@RequestMapping("/api/items")
public class OrderItemController {

    @Autowired
    private OrderItemService orderItemService;

    @Autowired
    private OrderService orderService;

    @Autowired
    private AuthService authService;

    @GetMapping("/{orderid}")
    public ResponseEntity<?> getItemsById(
            @PathVariable Integer orderid,
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization
    ) {
        // 1. 驗證 JWT，確認會員存在且帳號啟用
        User loginUser =
                authService.requireEnabledUser(authorization);

        // 2. 查詢明細所屬的訂單
        Order order = orderService.getOrdersById(orderid);

        // 3. 訂單不存在或不屬於本人，統一回傳 404
        if (order == null
                || order.getUser() == null
                || !loginUser.getId().equals(
                        order.getUser().getId()
                )) {

            return ResponseEntity.notFound().build();
        }

        // 4. 通過驗證後，才查詢商品明細
        return ResponseEntity.ok(
                orderItemService.getItemsById(orderid)
        );
    }
}