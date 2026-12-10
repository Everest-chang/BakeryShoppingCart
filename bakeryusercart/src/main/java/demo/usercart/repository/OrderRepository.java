package demo.usercart.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import demo.usercart.model.DeliveryMethod;
import demo.usercart.model.Order;
import demo.usercart.model.OrderStatus;
import demo.usercart.model.PaymentStatus;
import demo.usercart.model.User;

public interface OrderRepository extends JpaRepository<Order, Integer> {
	List<Order> findByUserUsername(String username);
	
    // 管理員確認轉帳收款
    @Modifying(
            flushAutomatically = true,
            clearAutomatically = true
    )
    @Query(value = """
            UPDATE orders
            SET payment_status = 'PAID'
            WHERE id = :id
              AND payment_method = 'BANK_TRANSFER'
              AND payment_status = 'PENDING'
              AND order_status <> 'CANCELLED'
            """, nativeQuery = true)
    int confirmBankTransferIfPending(
            @Param("id") Integer id
    );
    
    // 僅在資料仍符合 Service 驗證時的條件下更新
    @Modifying(
            flushAutomatically = true,
            clearAutomatically = true
    )
    @Query("""
            UPDATE Order o
            SET o.orderStatus = :targetStatus
            WHERE o.id = :id
              AND o.orderStatus = :expectedStatus
              AND o.paymentStatus = :expectedPaymentStatus
              AND o.deliveryMethod = :expectedDeliveryMethod
            """)
    int updateOrderStatusIfMatches(
            @Param("id") Integer id,
            @Param("expectedStatus") OrderStatus expectedStatus,
            @Param("expectedPaymentStatus")
            PaymentStatus expectedPaymentStatus,
            @Param("expectedDeliveryMethod")
            DeliveryMethod expectedDeliveryMethod,
            @Param("targetStatus") OrderStatus targetStatus
    );
    
    // 管理員確認貨到付款或到店現金已收款
    @Modifying(
            flushAutomatically = true,
            clearAutomatically = true
    )
    @Query(value = """
            UPDATE orders
            SET payment_status = 'PAID'
            WHERE id = :id
              AND payment_status = 'PENDING'
              AND (
                  (
                      payment_method = 'CASH_ON_DELIVERY'
                      AND delivery_method IN (
                          'SEVEN_ELEVEN',
                          'FAMILY_MART'
                      )
                      AND order_status = 'SHIPPED'
                  )
                  OR
                  (
                      payment_method = 'CASH_AT_STORE'
                      AND delivery_method = 'STORE_PICKUP'
                      AND order_status = 'READY_FOR_PICKUP'
                  )
              )
            """, nativeQuery = true)
    int confirmOfflinePaymentIfPending(
            @Param("id") Integer id
    );

}
