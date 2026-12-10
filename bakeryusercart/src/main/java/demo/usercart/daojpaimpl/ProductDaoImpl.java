package demo.usercart.daojpaimpl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import demo.usercart.dao.ProductDao;
import demo.usercart.model.Product;
import demo.usercart.repository.ProductRepository;

@Repository("ProductDaoJpa")
public class ProductDaoImpl implements ProductDao {

	@Autowired
	ProductRepository productRepository;

	@Override
	public List<Product> findAll() {
		return productRepository.findAll();
	}

	@Override
	public Product findById(Integer id) {
		return productRepository.findById(id).orElse(null);
	}

	@Override
	public List<Product> findByCategory(String category) {
		return productRepository.findByCategory(category);
	}
	
	// 公開列表：查詢全部上架商品
	@Override
	public List<Product> findAllActive() {
	    return productRepository.findByActiveTrueOrderByIdAsc();
	}

	// 公開分類列表：查詢指定分類的上架商品
	@Override
	public List<Product> findActiveByCategory(String category) {
	    return productRepository
	            .findByCategoryAndActiveTrueOrderByIdAsc(category);
	}

	// 公開商品詳情：查詢指定的上架商品
	@Override
	public Product findActiveById(Integer id) {
	    return productRepository
	            .findByIdAndActiveTrue(id)
	            .orElse(null);
	}
	
	// 商品仍上架且庫存足夠時，才扣除指定數量
	@Override
	public int deductStockIfAvailable(Integer id, int quantity) {
	    return productRepository.deductStockIfAvailable(
	            id,
	            quantity
	    );
	}

	// 讀取指定商品的圖片
	@Override
	public Product findImageById(Integer id) {
		return productRepository.findImageById(id).map(image -> {
			Product product = new Product();

			product.setId(image.getId());
			product.setImageData(image.getImageData());
			product.setImageContentType(image.getImageContentType());

			return product;
		}).orElse(null);
	}

	// 轉存圖片，已經有圖片時不覆蓋
	@Override
	public int saveImageIfAbsent(Integer id, byte[] imageData, String imageContentType) {
		return productRepository.saveImageIfAbsent(id, imageData, imageContentType);
	}
	
    // 管理員調整商品庫存
    @Override
    public int adjustStockIfValid(Integer id, int adjustment) {
        return productRepository.adjustStockIfValid(id, adjustment);
    }
    
    // 管理員設定商品上下架狀態
    @Override
    public int updateActive(Integer id, boolean active) {
        return productRepository.updateActive(id, active);
    }
    
    // 管理員設定商品單價
    @Override
    public int updatePrice(Integer id, int price) {
        return productRepository.updatePrice(id, price);
    }

}
