package demo.usercart.mapper;

import java.util.List;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import demo.usercart.model.DeliveryMethod;
import demo.usercart.model.Order;
import demo.usercart.model.OrderItem;
import demo.usercart.model.OrderStatus;
import demo.usercart.model.PaymentStatus;

@Mapper
public interface OrderMapper {
	
	int save(Order order);
	
	int saveItem(OrderItem item);
	
	List<Order> findByUserUsername(@Param("username") String username);
	
	List<Order> findAll();
	
	Order findById(@Param("id") Integer orderid);
	
    // 將符合條件的轉帳訂單從待付款更新為已付款
    int confirmBankTransferIfPending(
            @Param("id") Integer id
    );
    
    // 僅在目前資料仍符合 Service 驗證時的條件下更新
    int updateOrderStatusIfMatches(
            @Param("id") Integer id,
            @Param("expectedStatus") OrderStatus expectedStatus,
            @Param("expectedPaymentStatus")
            PaymentStatus expectedPaymentStatus,
            @Param("expectedDeliveryMethod")
            DeliveryMethod expectedDeliveryMethod,
            @Param("targetStatus") OrderStatus targetStatus
    );
    
 // 將符合條件的貨到付款或到店現金訂單更新為已付款
    int confirmOfflinePaymentIfPending(
            @Param("id") Integer id
    );

}
