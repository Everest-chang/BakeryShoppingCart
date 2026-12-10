package demo.usercart.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import demo.usercart.model.DeliveryMethod;
import demo.usercart.model.Order;
import demo.usercart.model.OrderStatus;
import demo.usercart.model.PaymentMethod;
import demo.usercart.model.PaymentStatus;

public record AdminOrderResponse(
        Integer id,
        LocalDateTime orderTime,
        String username,

        Integer subtotal,
        Integer shippingFee,
        int totalPrice,

        DeliveryMethod deliveryMethod,
        String recipientName,
        String recipientPhone,
        String deliveryAddress,
        String pickupStoreName,
        String pickupStoreCode,
        LocalDate pickupDate,

        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        OrderStatus orderStatus
) {

    public static AdminOrderResponse from(Order order) {
        return new AdminOrderResponse(
                order.getId(),
                order.getOrderTime(),
                order.getUser() == null
                        ? null
                        : order.getUser().getUsername(),

                order.getSubtotal(),
                order.getShippingFee(),
                order.getTotalPrice(),

                order.getDeliveryMethod(),
                order.getRecipientName(),
                order.getRecipientPhone(),
                order.getDeliveryAddress(),
                order.getPickupStoreName(),
                order.getPickupStoreCode(),
                order.getPickupDate(),

                order.getPaymentMethod(),
                order.getPaymentStatus(),
                order.getOrderStatus()
        );
    }
}
