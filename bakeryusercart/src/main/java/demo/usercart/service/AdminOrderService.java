package demo.usercart.service;

import java.util.List;

import demo.usercart.dto.AdminOrderDetailResponse;
import demo.usercart.dto.AdminOrderResponse;
import demo.usercart.dto.UpdateOrderStatusRequest;

public interface AdminOrderService {

    // 管理員查詢所有訂單的基本資料
    List<AdminOrderResponse> getOrders();

    // 管理員查詢單筆訂單的基本資料
    AdminOrderResponse getOrderById(Integer id);
    
    // 管理員查詢單筆訂單，包含基本資料與商品明細
    AdminOrderDetailResponse getOrderDetail(Integer id);
    
    // 管理員核對轉帳入帳後，確認收款
    AdminOrderResponse confirmBankTransfer(Integer id);
    
    // 管理員依配送方式、付款狀態與目前進度更新訂單狀態
    AdminOrderResponse updateOrderStatus(
            Integer id,
            UpdateOrderStatusRequest request
    );
    
    // 管理員確認貨到付款或到店現金已收款
    AdminOrderResponse confirmOfflinePayment(Integer id);
}
