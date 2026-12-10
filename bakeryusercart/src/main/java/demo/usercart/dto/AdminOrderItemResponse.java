package demo.usercart.dto;

import demo.usercart.model.OrderItem;

public record AdminOrderItemResponse(
        int productId,
        String productTitle,
        int unitPrice,
        int quantity,
        long subtotal
) {

    public static AdminOrderItemResponse from(OrderItem item) {
        return new AdminOrderItemResponse(
                item.getPid(),
                item.getProductTitle(),
                item.getProductPrice(),
                item.getQuantity(),
                (long) item.getProductPrice() * item.getQuantity()
        );
    }
}
