package demo.usercart.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import demo.usercart.dto.AdminOrderDetailResponse;
import demo.usercart.dto.AdminOrderResponse;
import demo.usercart.dto.UpdateOrderStatusRequest;
import demo.usercart.service.AdminOrderService;
import demo.usercart.service.AuthService;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final AdminOrderService adminOrderService;
    private final AuthService authService;

    public AdminOrderController(
            AdminOrderService adminOrderService,
            AuthService authService
    ) {
        this.adminOrderService = adminOrderService;
        this.authService = authService;
    }

    // 管理員查詢所有會員的訂單
    @GetMapping
    public List<AdminOrderResponse> getOrders(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization
    ) {
        authService.requireAdmin(authorization);

        return adminOrderService.getOrders();
    }

    // 管理員查詢單筆訂單的基本資料
    @GetMapping("/{id}")
    public AdminOrderResponse getOrderById(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization,
            @PathVariable("id") Integer id
    ) {
        authService.requireAdmin(authorization);

        return adminOrderService.getOrderById(id);
    }
    
    // 管理員查詢訂單基本資料與商品明細
    @GetMapping("/{id}/detail")
    public AdminOrderDetailResponse getOrderDetail(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization,
            @PathVariable("id") Integer id
    ) {
        // 先驗證管理員身分，才允許查詢
        authService.requireAdmin(authorization);

        return adminOrderService.getOrderDetail(id);
    }
    
    // 管理員核對銀行入帳後，確認轉帳收款
    @PatchMapping("/{id}/confirm-bank-transfer")
    public AdminOrderResponse confirmBankTransfer(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization,
            @PathVariable("id") Integer id
    ) {
        // 先驗證管理員身分
        authService.requireAdmin(authorization);

        return adminOrderService.confirmBankTransfer(id);
    }
    
    // 管理員更新訂單處理狀態
    @PatchMapping("/{id}/status")
    public AdminOrderResponse updateOrderStatus(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization,
            @PathVariable("id") Integer id,
            @RequestBody UpdateOrderStatusRequest request
    ) {
        // 先驗證管理員身分
        authService.requireAdmin(authorization);

        return adminOrderService.updateOrderStatus(id, request);
    }
    
    // 管理員確認貨到付款或到店現金已收款
    @PatchMapping("/{id}/confirm-offline-payment")
    public AdminOrderResponse confirmOfflinePayment(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization,
            @PathVariable("id") Integer id
    ) {
        // 先驗證管理員身分
        authService.requireAdmin(authorization);

        return adminOrderService.confirmOfflinePayment(id);
    }
}
