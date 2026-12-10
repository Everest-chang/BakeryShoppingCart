package demo.usercart.dao;

import java.util.List;

import demo.usercart.model.DeliveryMethod;
import demo.usercart.model.Order;
import demo.usercart.model.OrderStatus;
import demo.usercart.model.PaymentStatus;

public interface OrderDao {
	
	Order save(Order order);
	
	List<Order> findByUserUsername(String username);
	
	List<Order> findAll();
	
	Order findById(Integer orderid);
	
    // 僅將未取消、付款方式為轉帳且仍待付款的訂單更新為已付款
    // 回傳成功更新的資料筆數
    int confirmBankTransferIfPending(Integer id);
    
    // 僅在訂單狀態、付款狀態與配送方式仍符合預期時更新
    int updateOrderStatusIfMatches(
            Integer id,
            OrderStatus expectedStatus,
            PaymentStatus expectedPaymentStatus,
            DeliveryMethod expectedDeliveryMethod,
            OrderStatus targetStatus
    );
    
    // 符合配送、付款方式及處理進度時，將待付款更新為已付款
    int confirmOfflinePaymentIfPending(Integer id);

}
