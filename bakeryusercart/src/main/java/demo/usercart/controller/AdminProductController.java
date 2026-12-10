package demo.usercart.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import demo.usercart.dto.AdjustProductStockRequest;
import demo.usercart.dto.AdminProductResponse;
import demo.usercart.dto.UpdateProductActiveRequest;
import demo.usercart.dto.UpdateProductPriceRequest;
import demo.usercart.service.AdminProductService;
import demo.usercart.service.AuthService;

@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    private final AdminProductService adminProductService;
    private final AuthService authService;

    public AdminProductController(
            AdminProductService adminProductService,
            AuthService authService
    ) {
        this.adminProductService = adminProductService;
        this.authService = authService;
    }

    // 查詢全部商品，包含下架商品
    @GetMapping
    public List<AdminProductResponse> getProducts(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization
    ) {
        authService.requireAdmin(authorization);

        return adminProductService.getProducts();
    }

    // 查詢指定商品，包含下架商品
    @GetMapping("/{id}")
    public AdminProductResponse getProductById(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization,
            @PathVariable("id") Integer id
    ) {
        authService.requireAdmin(authorization);

        return adminProductService.getProductById(id);
    }
    
    // 管理員增加或減少商品庫存
    @PatchMapping("/{id}/stock")
    public AdminProductResponse adjustStock(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization,
            @PathVariable("id") Integer id,
            @RequestBody AdjustProductStockRequest request
    ) {
        // 先驗證管理員身分，再執行庫存調整
        authService.requireAdmin(authorization);

        return adminProductService.adjustStock(id, request);
    }
    
    // 管理員設定商品上架或下架
    @PatchMapping("/{id}/active")
    public AdminProductResponse updateActive(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization,
            @PathVariable("id") Integer id,
            @RequestBody UpdateProductActiveRequest request
    ) {
        // 先驗證管理員身分
        authService.requireAdmin(authorization);

        return adminProductService.updateActive(id, request);
    }
    
    // 管理員設定商品單價
    @PatchMapping("/{id}/price")
    public AdminProductResponse updatePrice(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization,
            @PathVariable("id") Integer id,
            @RequestBody UpdateProductPriceRequest request
    ) {
        // 先驗證管理員身分，再修改價格
        authService.requireAdmin(authorization);

        return adminProductService.updatePrice(id, request);
    }
}