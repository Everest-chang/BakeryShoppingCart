package demo.usercart.dto;

import java.math.BigDecimal;

public record UpdateProductPriceRequest(
        BigDecimal price
) {
}