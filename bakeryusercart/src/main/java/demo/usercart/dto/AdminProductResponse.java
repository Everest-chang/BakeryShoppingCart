package demo.usercart.dto;

import demo.usercart.model.Product;

public record AdminProductResponse(
        Integer id,
        String title,
        String description,
        String category,
        double price,
        int stock,
        boolean active
) {

    public static AdminProductResponse from(Product product) {
        return new AdminProductResponse(
                product.getId(),
                product.getTitle(),
                product.getDescription(),
                product.getCategory(),
                product.getPrice(),
                product.getStock(),
                product.isActive()
        );
    }
}
