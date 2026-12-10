package demo.usercart.dto;

import demo.usercart.model.OrderStatus;

public record UpdateOrderStatusRequest(
        OrderStatus orderStatus
) {
}