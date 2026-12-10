package demo.usercart.model;

public enum OrderStatus {

    // 訂單已成立，等待處理
    PENDING,

    // 商品準備中
    PREPARING,

    // 宅配或超商訂單已出貨
    SHIPPED,

    // 到店取貨訂單已備妥，等待顧客取貨
    READY_FOR_PICKUP,

    // 訂單已完成
    COMPLETED,

    // 訂單已取消
    CANCELLED
}
