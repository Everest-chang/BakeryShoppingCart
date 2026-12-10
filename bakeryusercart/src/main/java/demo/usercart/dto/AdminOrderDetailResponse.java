package demo.usercart.dto;

import java.util.List;

public record AdminOrderDetailResponse(
        AdminOrderResponse order,
        List<AdminOrderItemResponse> items
) {

    public AdminOrderDetailResponse {
        items = List.copyOf(items);
    }
}
