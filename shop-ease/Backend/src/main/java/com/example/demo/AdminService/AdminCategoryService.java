package com.example.demo.AdminService;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.entities.Category;
import com.example.demo.repository.CategoryRepository;
import com.example.demo.repository.ProductRepository;

@Service
public class AdminCategoryService {

	private final CategoryRepository categoryRepository;
	private final ProductRepository productRepository;

	public AdminCategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
		this.categoryRepository = categoryRepository;
		this.productRepository = productRepository;
	}

	public List<Category> getAllCategories() {
		return categoryRepository.findAll();
	}

	public Category addCategory(String categoryName) {
		if (categoryName == null || categoryName.isBlank()) {
			throw new IllegalArgumentException("Category name is required");
		}
		if (categoryRepository.findBycategoryName(categoryName).isPresent()) {
			throw new IllegalArgumentException("Category already exists");
		}
		Category category = new Category();
		category.setCategory_name(categoryName.trim());
		return categoryRepository.save(category);
	}

	public void deleteCategory(Integer categoryId) {
		Category category = categoryRepository.findById(categoryId)
				.orElseThrow(() -> new IllegalArgumentException("Category not found"));

		boolean hasProducts = !productRepository.findByCategory_CategoryId(categoryId).isEmpty();
		if (hasProducts) {
			throw new IllegalArgumentException("Cannot delete a category that still has products. Delete or move its products first.");
		}
		categoryRepository.delete(category);
	}
}
