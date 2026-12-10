package demo.usercart.daomybatisimpl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import demo.usercart.dao.OrderDao;
import demo.usercart.mapper.OrderMapper;
import demo.usercart.model.DeliveryMethod;
import demo.usercart.model.Order;
import demo.usercart.model.OrderItem;
import demo.usercart.model.OrderStatus;
import demo.usercart.model.PaymentStatus;

@Repository("OrderDaoMybatis")
public class OrderDaoImpl implements OrderDao{
	
	@Autowired
	OrderMapper orderMapper;

	@Override
	public Order save(Order order) {
		// 先新增 orders
        orderMapper.save(order);

        // 這時候 MySQL 自動產生的 id
        // 已經被塞回 order.id

        for (OrderItem item : order.getItems()) {

            item.setOrder(order);

            orderMapper.saveItem(item);
        }

        return order;
	}

	@Override
	public List<Order> findByUserUsername(String username) {
		return orderMapper.findByUserUsername(username);
	}

	@Override
	public List<Order> findAll() {
		return orderMapper.findAll();
	}

	@Override
	public Order findById(Integer orderid) {
		return orderMapper.findById(orderid);
	}
	
    // 管理員確認轉帳收款
    @Override
    public int confirmBankTransferIfPending(Integer id) {
        return orderMapper.confirmBankTransferIfPending(id);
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
        return orderMapper.updateOrderStatusIfMatches(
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
        return orderMapper.confirmOfflinePaymentIfPending(id);
    }
	
}
