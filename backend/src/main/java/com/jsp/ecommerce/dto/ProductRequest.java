package com.jsp.ecommerce.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Product create/update request")
public class ProductRequest {

    @Size(min = 3, max = 50, message = "Name should be 3~50 characters")
    @Schema(description = "Product name", example = "Wireless Mouse")
    private String name;

    @Size(min = 15, max = 255, message = "Description should be 15~255 characters")
    @Schema(description = "Product description", example = "High precision wireless mouse with USB receiver")
    private String description;

    @Schema(description = "Product image URL", example = "https://res.cloudinary.com/demo/image/upload/sample.jpg")
    private String imageUrl;

    @Min(value = 1, message = "Minimum product price should be 1")
    @Max(value = 100000, message = "Maximum product price allowed is 1,00,000")
    @Schema(description = "Product price", example = "599.99")
    private double price;

    @Min(value = 1, message = "At least 1 stock is required")
    @Max(value = 100, message = "At max 100 stocks are available")
    @Schema(description = "Stock quantity", example = "25")
    private int stock;

    @NotEmpty(message = "Category is required")
    @Schema(description = "Product category", example = "Electronics")
    private String category;
}
