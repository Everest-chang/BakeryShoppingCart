package demo.usercart.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import demo.usercart.dao.OrderDao;
import demo.usercart.dao.OrderItemDao;
import demo.usercart.dto.AdminOrderDetailResponse;
import demo.usercart.dto.AdminOrderItemResponse;
import demo.usercart.dto.AdminOrderResponse;
import demo.usercart.dto.UpdateOrderStatusRequest;
import demo.usercart.model.DeliveryMethod;
import demo.usercart.model.Order;
import demo.usercart.model.OrderStatus;
import demo.usercart.model.PaymentMethod;
import demo.usercart.model.PaymentStatus;

@Service
@Transactional(readOnly = true)
public class AdminOrderServiceImpl implements AdminOrderService {

    private final OrderDao orderDao;
    private final OrderItemDao orderItemDao;

    public AdminOrderServiceImpl(
            @Qualifier("OrderDaoMybatis") OrderDao orderDao,
            @Qualifier("OrderItemDaoMybatis") OrderItemDao orderItemDao
    ) {
        this.orderDao = orderDao;
        this.orderItemDao = orderItemDao;
    }

    @Override
    public List<AdminOrderResponse> getOrders() {
        return orderDao.findAll()
                .stream()
                .map(AdminOrderResponse::from)
                .toList();
    }

    @Override
    public AdminOrderResponse getOrderById(Integer id) {
        if (id == null || id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "訂單編號必須是正整數"
            );
        }

        Order order = orderDao.findById(id);

        if (order == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "找不到訂單，編號：" + id
            );
        }

        return AdminOrderResponse.from(order);
    }
    
    @Override
    public AdminOrderDetailResponse getOrderDetail(Integer id) {
        // 1. 檢查編號、確認訂單存在並取得基本資料
        AdminOrderResponse order = getOrderById(id);

        // 2. 查詢該訂單的商品明細，轉成 DTO
        List<AdminOrderItemResponse> items =
                orderItemDao.findByOrderId(id)
                        .stream()
                        .map(AdminOrderItemResponse::from)
                        .toList();

        // 3. 組合完整回應
        return new AdminOrderDetailResponse(order, items);
    }
    
    @Override
    @Transactional
    public AdminOrderResponse confirmBankTransfer(Integer id) {
        // 1. 檢查訂單編號
        if (id == null || id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "訂單編號必須是正整數"
            );
        }

        // 2. 由資料庫檢查條件並更新，避免先讀取舊狀態再覆蓋
        int updatedRows = orderDao.confirmBankTransferIfPending(id);

        if (updatedRows < 0 || updatedRows > 1) {
            throw new IllegalStateException(
                    "確認收款更新筆數異常，訂單編號：" + id
            );
        }

        // 3. 取得更新後的訂單
        Order order = orderDao.findById(id);

        if (order == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "找不到訂單，編號：" + id
            );
        }

        // 4. 確認付款方式
        if (order.getPaymentMethod() != PaymentMethod.BANK_TRANSFER) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "此訂單不是轉帳付款，無法使用確認轉帳功能"
            );
        }

        // 5. 已取消或缺少處理狀態的訂單，不允許確認
        if (order.getOrderStatus() == null
                || order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "訂單已取消或缺少處理狀態，無法確認收款"
            );
        }

        // 6. 本次更新成功，或先前已確認付款，皆回傳目前結果
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            return AdminOrderResponse.from(order);
        }

        // SQL 回報已更新，讀回卻不是已付款，屬於異常
        if (updatedRows == 1) {
            throw new IllegalStateException(
                    "確認收款後付款狀態異常，訂單編號：" + id
            );
        }

        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "目前付款狀態不允許確認轉帳，請重新載入訂單"
        );
    }
    
    @Override
    @Transactional
    public AdminOrderResponse updateOrderStatus(
            Integer id,
            UpdateOrderStatusRequest request
    ) {
        // 1. 檢查輸入
        if (id == null || id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "訂單編號必須是正整數"
            );
        }

        if (request == null || request.orderStatus() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "請指定訂單處理狀態"
            );
        }

        OrderStatus targetStatus = request.orderStatus();

        // 取消訂單必須走另外的庫存與付款處理流程
        if (targetStatus == OrderStatus.PENDING
                || targetStatus == OrderStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "此功能不允許改回待處理或取消訂單"
            );
        }

        // 2. 查詢目前訂單
        Order order = orderDao.findById(id);

        if (order == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "找不到訂單，編號：" + id
            );
        }

        OrderStatus currentStatus = order.getOrderStatus();
        PaymentStatus paymentStatus = order.getPaymentStatus();
        PaymentMethod paymentMethod = order.getPaymentMethod();
        DeliveryMethod deliveryMethod = order.getDeliveryMethod();

        if (currentStatus == null
                || paymentStatus == null
                || paymentMethod == null
                || deliveryMethod == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "訂單資料不完整，無法更新處理狀態"
            );
        }

        if (currentStatus == OrderStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "已取消的訂單不能更新處理狀態"
            );
        }

        // 重複設定目前狀態，不再次更新
        if (currentStatus == targetStatus) {
            return AdminOrderResponse.from(order);
        }

        // 3. 判斷下一個合法狀態
        OrderStatus nextStatus = switch (currentStatus) {
            case PENDING -> OrderStatus.PREPARING;

            case PREPARING -> switch (deliveryMethod) {
                case STORE_PICKUP -> OrderStatus.READY_FOR_PICKUP;
                case HOME_DELIVERY, SEVEN_ELEVEN, FAMILY_MART ->
                        OrderStatus.SHIPPED;
            };

            case SHIPPED ->
                    deliveryMethod == DeliveryMethod.STORE_PICKUP
                            ? null
                            : OrderStatus.COMPLETED;

            case READY_FOR_PICKUP ->
                    deliveryMethod == DeliveryMethod.STORE_PICKUP
                            ? OrderStatus.COMPLETED
                            : null;

            case COMPLETED, CANCELLED -> null;
        };

        if (nextStatus != targetStatus) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "不允許此狀態轉換，請依配送方式與訂單進度操作"
            );
        }

        // 4. 轉帳訂單必須先確認付款，才能出貨或備妥取貨
        boolean handingOver =
                targetStatus == OrderStatus.SHIPPED
                || targetStatus == OrderStatus.READY_FOR_PICKUP;

        if (handingOver
                && paymentMethod == PaymentMethod.BANK_TRANSFER
                && paymentStatus != PaymentStatus.PAID) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "轉帳訂單尚未確認收款，無法出貨或標記為待取貨"
            );
        }

        // 所有付款方式都必須確認收款，才能結案
        if (targetStatus == OrderStatus.COMPLETED
                && paymentStatus != PaymentStatus.PAID) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "尚未確認收款，無法將訂單標記為已完成"
            );
        }

        // 5. 更新時再次比對原本狀態，避免覆蓋其他操作
        int updatedRows = orderDao.updateOrderStatusIfMatches(
                id,
                currentStatus,
                paymentStatus,
                deliveryMethod,
                targetStatus
        );

        if (updatedRows == 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "訂單資料已變更，請重新載入後再操作"
            );
        }

        if (updatedRows != 1) {
            throw new IllegalStateException(
                    "訂單狀態更新筆數異常，訂單編號：" + id
            );
        }

        // 6. 回傳更新結果
        Order updatedOrder = orderDao.findById(id);

        if (updatedOrder == null
                || updatedOrder.getOrderStatus() != targetStatus) {
            throw new IllegalStateException(
                    "訂單狀態更新結果異常，訂單編號：" + id
            );
        }

        return AdminOrderResponse.from(updatedOrder);
    }
    
    @Override
    @Transactional
    public AdminOrderResponse confirmOfflinePayment(Integer id) {
        // 1. 檢查訂單編號
        if (id == null || id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "訂單編號必須是正整數"
            );
        }

        // 2. 由資料庫檢查條件並更新付款狀態
        int updatedRows = orderDao.confirmOfflinePaymentIfPending(id);

        if (updatedRows < 0 || updatedRows > 1) {
            throw new IllegalStateException(
                    "確認收款更新筆數異常，訂單編號：" + id
            );
        }

        // 3. 查詢更新後的訂單
        Order order = orderDao.findById(id);

        if (order == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "找不到訂單，編號：" + id
            );
        }

        // 4. 檢查付款方式與配送方式是否匹配
        boolean convenienceStorePayment =
                order.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY
                && (
                    order.getDeliveryMethod() == DeliveryMethod.SEVEN_ELEVEN
                    || order.getDeliveryMethod() == DeliveryMethod.FAMILY_MART
                );

        boolean storeCashPayment =
                order.getPaymentMethod() == PaymentMethod.CASH_AT_STORE
                && order.getDeliveryMethod() == DeliveryMethod.STORE_PICKUP;

        if (!convenienceStorePayment && !storeCashPayment) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "此訂單的付款或配送方式不適用此收款確認功能"
            );
        }

        OrderStatus status = order.getOrderStatus();

        if (status == null || status == OrderStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "訂單已取消或缺少處理狀態，無法確認收款"
            );
        }

        // 5. 確認目前處理進度
        boolean readyToConfirm =
                (convenienceStorePayment && status == OrderStatus.SHIPPED)
                || (storeCashPayment && status == OrderStatus.READY_FOR_PICKUP);

        // 已完成且已付款時，允許重複確認並回傳目前結果
        if (order.getPaymentStatus() == PaymentStatus.PAID
                && (readyToConfirm || status == OrderStatus.COMPLETED)) {
            return AdminOrderResponse.from(order);
        }

        // SQL 回報更新成功，卻沒有讀到預期結果，回滾交易
        if (updatedRows == 1) {
            throw new IllegalStateException(
                    "確認收款後訂單資料異常，訂單編號：" + id
            );
        }

        if (!readyToConfirm) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "超商貨到付款須已出貨；到店現金須已備妥待取貨，才能確認收款"
            );
        }

        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "目前付款狀態不允許確認收款，請重新載入訂單"
        );
    }
}