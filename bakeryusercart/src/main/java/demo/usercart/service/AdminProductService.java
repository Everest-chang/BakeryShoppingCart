package demo.usercart.service;

import java.util.List;

import demo.usercart.dto.AdjustProductStockRequest;
import demo.usercart.dto.AdminProductResponse;

public interface AdminProductService {

    // 管理員查詢所有商品，包含上架與下架商品
    List<AdminProductResponse> getProducts();

    // 管理員查詢單一商品，包含下架商品
    AdminProductResponse getProductById(Integer id);
    
    // 管理員增加或減少商品庫存
    AdminProductResponse adjustStock(
            Integer id,
            AdjustProductStockRequest request
    );
}