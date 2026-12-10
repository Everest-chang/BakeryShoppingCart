package demo.usercart.daojpaimpl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import demo.usercart.dao.OrderDao;
import demo.usercart.model.DeliveryMethod;
import demo.usercart.model.Order;
import demo.usercart.model.OrderStatus;
import demo.usercart.model.PaymentStatus;
import demo.usercart.repository.OrderRepository;

@Repository("OrderDaoJpa")
public class OrderDaoImpl implements OrderDao {
	
	@Autowired
	OrderRepository orderRepository;

	@Override
	public Order save(Order order) {
		return orderRepository.save(order);
	}

	@Override
	public List<Order> findByUserUsername(String username) {
		return orderRepository.findByUserUsername(username);
	}

	@Override
	public List<Order> findAll() {
		return orderRepository.findAll();
	}

	@Override
	public Order findById(Integer orderid) {
		return orderRepository.findById(orderid).orElse(null);
	}
	
    // 管理員確認轉帳收款
    @Override
    public int confirmBankTransferIfPending(Integer id) {
        return orderRepository.confirmBankTransferIfPending(id);
    }
    
    // 條件符合時，更新訂單處理狀態
    @Override
    public int updateOrderStatusIfMatches(
            Integer id,
            OrderStatus expectedStatus,
            PaymentStatus expectedPaymentStatus,
            DeliveryMethod expectedDeliveryMethod,
            OrderStatus targetStatus
    ) {
        return orderRepository.updateOrderStatusIfMatches(
                id,
                expectedStatus,
                expectedPaymentStatus,
                expectedDeliveryMethod,
                targetStatus
        );
    }
    
    // 管理員確認貨到付款或到店現金已收款
    @Override
    public int confirmOfflinePaymentIfPending(Integer id) {
        return orderRepository.confirmOfflinePaymentIfPending(id);
    }

}
