package demo.usercart.dao;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import demo.usercart.model.DeliveryMethod;
import demo.usercart.model.Order;
import demo.usercart.model.OrderStatus;
import demo.usercart.model.PaymentStatus;
import demo.usercart.repository.OrderRepository;

@Repository("orderDaoJpa")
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

    @Override
    public int confirmBankTransferIfPending(Integer id) {
        return orderRepository.confirmBankTransferIfPending(id);
    }

    @Override
    public int updateOrderStatusIfMatches(
            Integer id,
            OrderStatus expectedStatus,
            PaymentStatus expectedPaymentStatus,
            DeliveryMethod expectedDeliveryMethod,
            OrderStatus targetStatus
    ) {
        return orderRepository.updateOrderStatusIfMatches(
                id, expectedStatus, expectedPaymentStatus, expectedDeliveryMethod, targetStatus
        );
    }

}
