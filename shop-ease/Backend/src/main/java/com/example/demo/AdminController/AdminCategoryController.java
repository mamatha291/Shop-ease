package com.example.demo.AdminController;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.AdminService.AdminCategoryService;
import com.example.demo.entities.Category;

@RestController
@RequestMapping("/admin/categories")
@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*", "http://0.0.0.0:*"}, allowCredentials = "true")
public class AdminCategoryController {

	private final AdminCategoryService adminCategoryService;

	public AdminCategoryController(AdminCategoryService adminCategoryService) {
		this.adminCategoryService = adminCategoryService;
	}

	@GetMapping
	public ResponseEntity<?> getCategories() {
		try {
			return ResponseEntity.ok(adminCategoryService.getAllCategories());
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Something went wrong");
		}
	}

	@PostMapping("/add")
	public ResponseEntity<?> addCategory(@RequestBody Map<String, String> body) {
		try {
			Category saved = adminCategoryService.addCategory(body.get("categoryName"));
			Map<String, Object> response = new HashMap<>();
			response.put("message", "Category added successfully");
			response.put("category", saved);
			return ResponseEntity.status(HttpStatus.CREATED).body(response);
		} catch (IllegalArgumentException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Something went wrong"));
		}
	}

	@DeleteMapping("/delete")
	public ResponseEntity<?> deleteCategory(@RequestBody Map<String, Integer> body) {
		try {
			Integer categoryId = body.get("categoryId");
			adminCategoryService.deleteCategory(categoryId);
			return ResponseEntity.ok(Map.of("message", "Category deleted successfully"));
		} catch (IllegalArgumentException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Something went wrong"));
		}
	}
}
