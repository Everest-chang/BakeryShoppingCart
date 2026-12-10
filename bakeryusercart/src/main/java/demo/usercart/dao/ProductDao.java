package demo.usercart.dao;

import java.util.List;

import demo.usercart.model.Product;

public interface ProductDao {
	
	List<Product> findAll();
	
	Product findById(Integer id);
	
	List<Product> findByCategory(String category);
	
	// 公開商品列表：只查詢上架商品
	List<Product> findAllActive();

	// 公開分類列表：只查詢指定分類的上架商品
	List<Product> findActiveByCategory(String category);

	// 公開商品詳情：只查詢上架的指定商品
	Product findActiveById(Integer id);
	
	// 讀取指定商品的圖片內容與格式
	Product findImageById(Integer id);

	// 只替尚未儲存圖片的商品寫入圖片資料
	int saveImageIfAbsent(
	        Integer id,
	        byte[] imageData,
	        String imageContentType
	);
	
	/**
	 * 商品仍上架且庫存足夠時，扣除指定數量。
	 *
	 * @param id 商品 ID
	 * @param quantity 扣除數量，必須大於 0
	 * @return 1：扣除成功；0：條件不符合，未扣除
	 */
	int deductStockIfAvailable(Integer id, int quantity);
	
    // 調整商品庫存，adjustment 可為正數或負數
    // 回傳成功更新的資料筆數
    int adjustStockIfValid(Integer id, int adjustment);
    
    // 設定商品上下架狀態，回傳更新筆數
    int updateActive(Integer id, boolean active);
    
    // 設定商品單價，回傳更新筆數
    int updatePrice(Integer id, int price);

}
