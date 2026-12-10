package demo.usercart.service;

import java.util.List;

import demo.usercart.dto.AdjustProductStockRequest;
import demo.usercart.dto.AdminProductResponse;
import demo.usercart.dto.UpdateProductActiveRequest;
import demo.usercart.dto.UpdateProductPriceRequest;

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
    
    // 管理員設定商品上架或下架
    AdminProductResponse updateActive(
            Integer id,
            UpdateProductActiveRequest request
    );
    
    // 管理員設定商品單價
    AdminProductResponse updatePrice(
            Integer id,
            UpdateProductPriceRequest request
    );
}